from __future__ import annotations

import base64
import hashlib
import json
from datetime import datetime, timezone
from typing import Any

import requests
from cryptography.fernet import Fernet, InvalidToken
from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.runtime import is_desktop_runtime
from app.core.url_safety import UnsafeServiceURL, validate_host_port_for_service, validate_url_for_service
from app.models.runtime_integration_config import RuntimeIntegrationConfig
from app.repositories import runtime_integration_configs
from app.services import audit_service
from app.services.desktop_config_service import get_admin_view
from app.services.opensearch_service import OpenSearchService
from app.services.wazuh_service import WazuhService

INTEGRATIONS: dict[str, dict[str, Any]] = {
    "opensearch": {
        "name": "OpenSearch",
        "category": "integrations",
        "config_fields": [
            "host",
            "port",
            "use_ssl",
            "verify_certs",
            "ssl_assert_hostname",
            "ssl_show_warn",
            "timeout_seconds",
        ],
        "secret_fields": [],
    },
    "wazuh": {
        "name": "Wazuh",
        "category": "integrations",
        "config_fields": ["manager_url", "api_username", "verify_ssl", "timeout_seconds"],
        "secret_fields": ["api_password"],
    },
    "ai_default": {
        "name": "Default AI Provider",
        "category": "ai_providers",
        "config_fields": ["provider"],
        "secret_fields": [],
    },
    "ollama": {
        "name": "Ollama",
        "category": "ai_providers",
        "config_fields": ["base_url"],
        "secret_fields": [],
    },
    "groq": {
        "name": "Groq",
        "category": "ai_providers",
        "config_fields": [],
        "secret_fields": ["api_key"],
    },
    "gemini": {
        "name": "Gemini",
        "category": "ai_providers",
        "config_fields": [],
        "secret_fields": ["api_key"],
    },
}


def _is_desktop_locked_integration(integration_id: str) -> bool:
    return is_desktop_runtime() and integration_id != "ai_default"


def _resolve_desktop_enabled(integration_id: str, desktop_view: dict[str, Any]) -> bool:
    if integration_id == "opensearch":
        return True
    if integration_id == "wazuh":
        return bool(str(desktop_view.get("wazuh_manager_url", "")).strip())
    if integration_id == "groq":
        return bool(desktop_view.get("groq_api_key_configured"))
    if integration_id == "gemini":
        return bool(desktop_view.get("gemini_api_key_configured"))
    return True


def _config_owner_for(integration_id: str) -> str:
    if _is_desktop_locked_integration(integration_id):
        return "electron-secure-config"
    return "runtime-integration-db"


def _secrets_owner_for(integration_id: str) -> str:
    if _is_desktop_locked_integration(integration_id):
        return "electron-secure-config"
    return "runtime-integration-db"


def _fernet() -> Fernet:
    digest = hashlib.sha256(settings.SECRET_KEY.encode("utf-8")).digest()
    key = base64.urlsafe_b64encode(digest)
    return Fernet(key)


def _encrypt_payload(payload: dict[str, str]) -> str:
    token = _fernet().encrypt(json.dumps(payload).encode("utf-8"))
    return token.decode("utf-8")


def _decrypt_payload(payload: str | None) -> dict[str, str]:
    if not payload:
        return {}
    try:
        raw = _fernet().decrypt(payload.encode("utf-8"))
        decoded = json.loads(raw.decode("utf-8"))
        if isinstance(decoded, dict):
            return {str(key): str(value) for key, value in decoded.items()}
    except (InvalidToken, ValueError, json.JSONDecodeError):
        return {}
    return {}


def _defaults_from_settings() -> dict[str, dict[str, Any]]:
    return {
        "opensearch": {
            "enabled": True,
            "config": {
                "host": settings.OPEN_SEARCH_HOST,
                "port": settings.OPEN_SEARCH_PORT,
                "use_ssl": settings.OPEN_SEARCH_USE_SSL,
                "verify_certs": settings.OPEN_SEARCH_VERIFY_CERTS,
                "ssl_assert_hostname": settings.OPEN_SEARCH_SSL_ASSERT_HOSTNAME,
                "ssl_show_warn": settings.OPEN_SEARCH_SSL_SHOW_WARN,
                "timeout_seconds": settings.OPEN_SEARCH_TIMEOUT_SECONDS,
            },
            "secrets": {},
            "state": "healthy",
            "reason": "Ready",
        },
        "wazuh": {
            "enabled": bool(settings.WAZUH_MANAGER_URL),
            "config": {
                "manager_url": settings.WAZUH_MANAGER_URL,
                "api_username": settings.WAZUH_API_USERNAME,
                "verify_ssl": settings.WAZUH_API_VERIFY_SSL,
                "timeout_seconds": settings.WAZUH_API_TIMEOUT_SECONDS,
            },
            "secrets": {"api_password": settings.WAZUH_API_PASSWORD} if settings.WAZUH_API_PASSWORD else {},
            "state": "misconfigured" if settings.WAZUH_MANAGER_URL and not settings.WAZUH_API_PASSWORD else "healthy",
            "reason": "Credentials required" if settings.WAZUH_MANAGER_URL and not settings.WAZUH_API_PASSWORD else "Ready",
        },
        "ai_default": {
            "enabled": True,
            "config": {"provider": settings.DEFAULT_AI_MODEL},
            "secrets": {},
            "state": "healthy",
            "reason": "Ready",
        },
        "ollama": {
            "enabled": True,
            "config": {"base_url": settings.OLLAMA_BASE_URL},
            "secrets": {},
            "state": "healthy",
            "reason": "Ready",
        },
        "groq": {
            "enabled": bool(settings.GROQ_API_KEY),
            "config": {},
            "secrets": {"api_key": settings.GROQ_API_KEY} if settings.GROQ_API_KEY else {},
            "state": "misconfigured" if not settings.GROQ_API_KEY else "healthy",
            "reason": "API key required" if not settings.GROQ_API_KEY else "Ready",
        },
        "gemini": {
            "enabled": bool(settings.GEMINI_API_KEY),
            "config": {},
            "secrets": {"api_key": settings.GEMINI_API_KEY} if settings.GEMINI_API_KEY else {},
            "state": "misconfigured" if not settings.GEMINI_API_KEY else "healthy",
            "reason": "API key required" if not settings.GEMINI_API_KEY else "Ready",
        },
    }


def _upsert_record(
    db: Session,
    *,
    integration_id: str,
    enabled: bool,
    config: dict[str, Any],
    secrets: dict[str, str],
    actor_id: str | None,
) -> RuntimeIntegrationConfig:
    record = runtime_integration_configs.get_by_id(db, integration_id)
    if record is None:
        record = RuntimeIntegrationConfig(id=integration_id, config={})
        db.add(record)
    record.enabled = enabled
    record.config = config
    record.secrets_encrypted = _encrypt_payload(secrets) if secrets else None
    record.updated_by = actor_id
    db.flush()
    return record


def _read_secret_flags(record: RuntimeIntegrationConfig | None, defaults: dict[str, str], integration_id: str) -> dict[str, bool]:
    secret_values = defaults.copy()
    if record is not None:
        secret_values.update(_decrypt_payload(record.secrets_encrypted))
    return {field: bool(secret_values.get(field)) for field in INTEGRATIONS[integration_id]["secret_fields"]}


def _read_config_value(record: RuntimeIntegrationConfig | None, defaults: dict[str, Any]) -> dict[str, Any]:
    value = defaults.copy()
    if record is not None and isinstance(record.config, dict):
        value.update(record.config)
    return value


def _ensure_valid_integration(integration_id: str) -> None:
    if integration_id not in INTEGRATIONS:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Integration not found")


def _integration_summary(
    *,
    integration_id: str,
    mode: str,
    enabled: bool,
    config: dict[str, Any],
    secret_flags: dict[str, bool],
    state: str,
    reason: str,
    last_checked_at: datetime | None,
    last_success_at: datetime | None,
) -> dict[str, Any]:
    remediation_hint = _remediation_hint_for(integration_id=integration_id, state=state, enabled=enabled)
    actionability = _actionability_for(state=state, enabled=enabled)
    return {
        "id": integration_id,
        "name": INTEGRATIONS[integration_id]["name"],
        "category": INTEGRATIONS[integration_id]["category"],
        "enabled": enabled,
        "state": state,
        "reason": reason,
        "last_checked_at": last_checked_at,
        "last_success_at": last_success_at,
        "config": config,
        "secret_flags": secret_flags,
        "mode": mode,
        "config_owner": _config_owner_for(integration_id),
        "secrets_owner": _secrets_owner_for(integration_id),
        "remediation_hint": remediation_hint,
        "actionability": actionability,
        "supports_test_connection": True,
    }


def _actionability_for(*, state: str, enabled: bool) -> str:
    if not enabled or state == "disabled":
        return "disabled"
    if state == "healthy":
        return "ready"
    if state == "misconfigured":
        return "requires_config"
    return "attention"


def _remediation_hint_for(*, integration_id: str, state: str, enabled: bool) -> str | None:
    if not enabled or state == "disabled":
        return "Enable this integration before running connection tests."
    if state == "healthy":
        return "No action required."
    if integration_id == "opensearch":
        return "Verify OpenSearch host, port, and TLS settings, then rerun the connection test."
    if integration_id == "wazuh":
        return "Confirm Wazuh manager URL and API credentials, then rerun connection test."
    if integration_id in {"groq", "gemini"}:
        return "Rotate API key and validate provider access from this host."
    if integration_id == "ollama":
        return "Confirm Ollama service is reachable from the backend runtime."
    if integration_id == "ai_default":
        return "Select a healthy provider and rerun connection tests on that provider."
    return "Review integration configuration and rerun the connection test."


def _status_from_record(record: RuntimeIntegrationConfig | None, fallback_state: str, fallback_reason: str) -> tuple[str, str, datetime | None, datetime | None]:
    if record is None:
        return fallback_state, fallback_reason, None, None
    return (
        record.status if record.status in {"healthy", "degraded", "misconfigured", "disabled"} else fallback_state,
        record.status_reason or fallback_reason,
        record.last_checked_at,
        record.last_success_at,
    )


def ensure_defaults(db: Session) -> None:
    defaults = _defaults_from_settings()
    changed = False
    for integration_id, entry in defaults.items():
        if runtime_integration_configs.get_by_id(db, integration_id):
            continue
        try:
            _upsert_record(
                db,
                integration_id=integration_id,
                enabled=bool(entry["enabled"]),
                config=dict(entry["config"]),
                secrets=dict(entry["secrets"]),
                actor_id=None,
            )
            changed = True
        except IntegrityError:
            db.rollback()
            # Another worker inserted defaults first; keep initialization idempotent.
            continue
    if changed:
        db.commit()


def list_integrations(db: Session) -> list[dict[str, Any]]:
    ensure_defaults(db)
    mode = "desktop" if is_desktop_runtime() else "web"
    defaults = _defaults_from_settings()
    results: list[dict[str, Any]] = []

    desktop_view = get_admin_view() if is_desktop_runtime() else None

    for integration_id, entry in defaults.items():
        record = runtime_integration_configs.get_by_id(db, integration_id)
        if is_desktop_runtime() and desktop_view is not None:
            config = _desktop_config_for_integration(integration_id, desktop_view)
            secret_flags = _desktop_secret_flags_for_integration(integration_id, desktop_view)
            enabled = _resolve_desktop_enabled(integration_id, desktop_view)
        else:
            config = _read_config_value(record, dict(entry["config"]))
            secret_flags = _read_secret_flags(record, dict(entry["secrets"]), integration_id)
            enabled = bool(record.enabled) if record is not None else bool(entry["enabled"])
        default_state = "disabled" if not enabled else entry["state"]
        state, reason, last_checked_at, last_success_at = _status_from_record(record, default_state, entry["reason"])
        results.append(
            _integration_summary(
                integration_id=integration_id,
                mode=mode,
                enabled=enabled,
                config=config,
                secret_flags=secret_flags,
                state=state,
                reason=reason,
                last_checked_at=last_checked_at,
                last_success_at=last_success_at,
            )
        )
    return results


def _desktop_config_for_integration(integration_id: str, desktop_view: dict[str, Any]) -> dict[str, Any]:
    if integration_id == "opensearch":
        return {
            "host": desktop_view["open_search_host"],
            "port": desktop_view["open_search_port"],
            "use_ssl": desktop_view["open_search_use_ssl"],
            "verify_certs": desktop_view["open_search_verify_certs"],
            "ssl_assert_hostname": desktop_view["open_search_ssl_assert_hostname"],
            "ssl_show_warn": desktop_view.get("open_search_ssl_show_warn", True),
            "timeout_seconds": desktop_view["open_search_timeout_seconds"],
        }
    if integration_id == "wazuh":
        return {
            "manager_url": desktop_view["wazuh_manager_url"],
            "api_username": desktop_view.get("wazuh_api_username", ""),
            "verify_ssl": desktop_view.get("wazuh_api_verify_ssl", True),
            "timeout_seconds": desktop_view.get("wazuh_api_timeout_seconds", 5.0),
        }
    if integration_id == "ai_default":
        return {"provider": desktop_view["default_ai_model"]}
    if integration_id == "ollama":
        return {"base_url": desktop_view["ollama_base_url"]}
    return {}


def _desktop_secret_flags_for_integration(integration_id: str, desktop_view: dict[str, Any]) -> dict[str, bool]:
    if integration_id == "wazuh":
        return {"api_password": bool(desktop_view.get("wazuh_api_password_configured"))}
    if integration_id == "groq":
        return {"api_key": bool(desktop_view.get("groq_api_key_configured"))}
    if integration_id == "gemini":
        return {"api_key": bool(desktop_view.get("gemini_api_key_configured"))}
    return {}


def update_integration(
    db: Session,
    *,
    integration_id: str,
    config: dict[str, Any],
    secrets: dict[str, str],
    enabled: bool | None,
    actor_id: str,
) -> dict[str, Any]:
    _ensure_valid_integration(integration_id)
    ensure_defaults(db)

    if is_desktop_runtime() and integration_id != "ai_default":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Desktop mode manages integration settings through the secure runtime panel.",
        )

    record = runtime_integration_configs.get_by_id(db, integration_id)
    entry = _defaults_from_settings()[integration_id]
    current_config = _read_config_value(record, dict(entry["config"]))
    current_secrets = dict(entry["secrets"])
    if record is not None:
        current_secrets.update(_decrypt_payload(record.secrets_encrypted))

    allowed_config = set(INTEGRATIONS[integration_id]["config_fields"])
    allowed_secrets = set(INTEGRATIONS[integration_id]["secret_fields"])
    for key, value in config.items():
        if key in allowed_config:
            current_config[key] = value
    for key, value in secrets.items():
        if key in allowed_secrets and value:
            current_secrets[key] = value

    _validate_integration(integration_id, current_config)

    next_enabled = record.enabled if record is not None else bool(entry["enabled"])
    if enabled is not None:
        next_enabled = enabled

    saved = _upsert_record(
        db,
        integration_id=integration_id,
        enabled=bool(next_enabled),
        config=current_config,
        secrets=current_secrets,
        actor_id=actor_id,
    )
    audit_service.write_audit_log(
        db,
        user_id=actor_id,
        action="admin.integration.updated",
        entity_type="integration",
        entity_id=integration_id,
        details={
            "enabled": bool(next_enabled),
            "updated_config_fields": sorted([key for key in config.keys() if key in allowed_config]),
            "updated_secret_fields": sorted([key for key in secrets.keys() if key in allowed_secrets and secrets.get(key)]),
        },
    )
    db.commit()
    db.refresh(saved)
    return get_integration(db, integration_id)


def _validate_integration(integration_id: str, config: dict[str, Any]) -> None:
    try:
        if integration_id == "opensearch":
            validate_host_port_for_service(
                str(config.get("host", "")),
                port=int(config.get("port", 0)),
                use_ssl=bool(config.get("use_ssl", True)),
                service_name="OpenSearch",
            )
        elif integration_id == "wazuh":
            validate_url_for_service(str(config.get("manager_url", "")), service_name="Wazuh")
        elif integration_id == "ollama":
            validate_url_for_service(str(config.get("base_url", "")), service_name="Ollama")
        elif integration_id == "ai_default":
            provider = str(config.get("provider", "")).strip().lower()
            if provider not in {"groq", "gemini", "ollama"}:
                raise ValueError("Provider must be one of: groq, gemini, ollama")
    except (UnsafeServiceURL, ValueError) as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc


def get_integration(db: Session, integration_id: str) -> dict[str, Any]:
    _ensure_valid_integration(integration_id)
    for item in list_integrations(db):
        if item["id"] == integration_id:
            return item
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Integration not found")


def set_integration_enabled(db: Session, *, integration_id: str, enabled: bool, actor_id: str) -> dict[str, Any]:
    _ensure_valid_integration(integration_id)
    ensure_defaults(db)
    if _is_desktop_locked_integration(integration_id):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Desktop mode manages integration enablement through the secure runtime panel.",
        )
    record = runtime_integration_configs.get_by_id(db, integration_id)
    if record is None:
        defaults = _defaults_from_settings()[integration_id]
        record = _upsert_record(
            db,
            integration_id=integration_id,
            enabled=enabled,
            config=dict(defaults["config"]),
            secrets=dict(defaults["secrets"]),
            actor_id=actor_id,
        )
    else:
        record.enabled = enabled
        record.updated_by = actor_id
    if enabled:
        record.status = "misconfigured"
        record.status_reason = "Enable requested. Run connection test to validate settings."
    else:
        record.status = "disabled"
        record.status_reason = "Disabled by administrator."
    record.last_checked_at = datetime.now(timezone.utc)
    db.flush()
    audit_service.write_audit_log(
        db,
        user_id=actor_id,
        action="admin.integration.toggled",
        entity_type="integration",
        entity_id=integration_id,
        details={"enabled": enabled},
    )
    db.commit()
    return get_integration(db, integration_id)


def _test_opensearch(config: dict[str, Any]) -> tuple[str, str]:
    client = OpenSearchService(host=str(config["host"]), port=int(config["port"]))
    connected = client._ensure_connection()  # noqa: SLF001
    if connected:
        return "healthy", "OpenSearch ping succeeded."
    return "degraded", "OpenSearch ping failed."


def _test_wazuh(config: dict[str, Any], secrets: dict[str, str]) -> tuple[str, str]:
    password = secrets.get("api_password", "")
    if not config.get("manager_url") or not config.get("api_username") or not password:
        return "misconfigured", "Wazuh manager URL, username, and password are required."
    client = WazuhService(
        base_url=str(config["manager_url"]),
        username=str(config["api_username"]),
        password=password,
        verify_ssl=bool(config.get("verify_ssl", True)),
        timeout_seconds=float(config.get("timeout_seconds", 5)),
    )
    try:
        snapshot = client.get_status_snapshot(force=True)
        return "healthy", f"Wazuh API connected ({snapshot.get('active_agents', 0)} active agents)."
    except Exception:
        return "degraded", "Wazuh API authentication or connectivity failed."


def _test_ollama(config: dict[str, Any]) -> tuple[str, str]:
    base_url = validate_url_for_service(str(config.get("base_url", "")), service_name="Ollama")
    response = requests.get(
        f"{base_url.rstrip('/')}/api/tags",
        timeout=8,
        allow_redirects=False,
    )
    if response.ok:
        return "healthy", "Ollama responded successfully."
    return "degraded", f"Ollama check failed ({response.status_code})."


def _test_groq(secrets: dict[str, str]) -> tuple[str, str]:
    token = secrets.get("api_key", "")
    if not token:
        return "misconfigured", "Groq API key is not configured."
    response = requests.get(
        "https://api.groq.com/openai/v1/models",
        headers={"Authorization": f"Bearer {token}"},
        timeout=8,
        allow_redirects=False,
    )
    if response.ok:
        return "healthy", "Groq API key validated."
    if response.status_code in {401, 403}:
        return "misconfigured", "Groq API key is invalid."
    return "degraded", f"Groq endpoint returned {response.status_code}."


def _test_gemini(secrets: dict[str, str]) -> tuple[str, str]:
    token = secrets.get("api_key", "")
    if not token:
        return "misconfigured", "Gemini API key is not configured."
    response = requests.get(
        "https://generativelanguage.googleapis.com/v1beta/models",
        params={"key": token},
        timeout=8,
        allow_redirects=False,
    )
    if response.ok:
        return "healthy", "Gemini API key validated."
    if response.status_code in {400, 401, 403}:
        return "misconfigured", "Gemini API key is invalid."
    return "degraded", f"Gemini endpoint returned {response.status_code}."


def _test_ai_default(config: dict[str, Any], integration_map: dict[str, dict[str, Any]]) -> tuple[str, str]:
    provider = str(config.get("provider", "")).strip().lower()
    if provider not in {"groq", "gemini", "ollama"}:
        return "misconfigured", "Default AI provider must be groq, gemini, or ollama."
    provider_item = integration_map.get(provider)
    if provider_item and provider_item["enabled"] and provider_item["state"] == "healthy":
        return "healthy", f"Default AI provider '{provider}' is healthy."
    return "degraded", f"Default AI provider '{provider}' is not healthy yet."


def test_integration(db: Session, *, integration_id: str, actor_id: str) -> dict[str, Any]:
    _ensure_valid_integration(integration_id)
    items = list_integrations(db)
    integration_map = {item["id"]: item for item in items}
    target = integration_map[integration_id]

    record = runtime_integration_configs.get_by_id(db, integration_id)
    if record is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Integration config is missing")

    if not target["enabled"]:
        record.status = "disabled"
        record.status_reason = "Integration is disabled."
        record.last_checked_at = datetime.now(timezone.utc)
        db.commit()
        return {
            "id": integration_id,
            "state": "disabled",
            "reason": "Integration is disabled.",
            "checked_at": record.last_checked_at,
            "remediation_hint": _remediation_hint_for(integration_id=integration_id, state="disabled", enabled=False),
        }

    secrets = _decrypt_payload(record.secrets_encrypted)
    config = target["config"]

    if integration_id == "opensearch":
        state, reason = _test_opensearch(config)
    elif integration_id == "wazuh":
        state, reason = _test_wazuh(config, secrets)
    elif integration_id == "ollama":
        state, reason = _test_ollama(config)
    elif integration_id == "groq":
        state, reason = _test_groq(secrets)
    elif integration_id == "gemini":
        state, reason = _test_gemini(secrets)
    else:
        state, reason = _test_ai_default(config, integration_map)

    now = datetime.now(timezone.utc)
    db.refresh(record)
    if not bool(record.enabled):
        record.status = "disabled"
        record.status_reason = "Integration is disabled."
        record.last_checked_at = now
        db.commit()
        return {
            "id": integration_id,
            "state": "disabled",
            "reason": "Integration is disabled.",
            "checked_at": now,
            "remediation_hint": _remediation_hint_for(integration_id=integration_id, state="disabled", enabled=False),
        }
    record.status = state
    record.status_reason = reason
    record.last_checked_at = now
    if state == "healthy":
        record.last_success_at = now
    db.flush()
    audit_service.write_audit_log(
        db,
        user_id=actor_id,
        action="admin.integration.tested",
        entity_type="integration",
        entity_id=integration_id,
        details={"state": state},
    )
    db.commit()
    return {
        "id": integration_id,
        "state": state,
        "reason": reason,
        "checked_at": now,
        "remediation_hint": _remediation_hint_for(integration_id=integration_id, state=state, enabled=True),
    }
