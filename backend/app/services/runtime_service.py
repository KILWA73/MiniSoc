from __future__ import annotations

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.runtime import get_database_engine_label, is_desktop_runtime
from app.services import desktop_config_service, integration_control_service


def _runtime_status_from_health_state(state: str) -> str:
    if state == "healthy":
        return "ok"
    if state == "misconfigured":
        return "configured"
    if state == "disabled":
        return "disabled"
    return "degraded"


def _remediation_hint_for(integration_id: str, state: str) -> str:
    if integration_id == "opensearch":
        if state == "misconfigured":
            return "Review OpenSearch host/port/SSL settings in Admin > Runtime and re-run connection test."
        if state == "disabled":
            return "Enable OpenSearch integration if live alert ingestion is required."
        if state == "degraded":
            return "Check OpenSearch connectivity and credentials, then run connection test from Admin."
        return "OpenSearch is healthy."
    if integration_id == "wazuh":
        if state == "misconfigured":
            return "Configure Wazuh manager URL and credentials in Admin > Runtime."
        if state == "disabled":
            return "Enable Wazuh if manager telemetry is needed."
        if state == "degraded":
            return "Validate Wazuh API connectivity and credentials, then test connection."
        return "Wazuh integration is healthy."
    return "Review integration configuration in Admin."


def _runtime_health_from_opensearch(opensearch_state: str | None, alerts_source: str) -> str:
    if alerts_source == "opensearch":
        return "healthy"
    if opensearch_state == "misconfigured":
        return "misconfigured"
    if opensearch_state == "disabled":
        return "disabled"
    if opensearch_state == "degraded":
        return "fallback"
    return "degraded"


def get_runtime_status(db: Session) -> dict:
    integrations = integration_control_service.list_integrations(db)
    by_id = {item["id"]: item for item in integrations}
    opensearch_status = by_id.get("opensearch")
    opensearch_state = opensearch_status["state"] if opensearch_status else None
    alerts_source = (
        "opensearch"
        if opensearch_status and opensearch_status["enabled"] and opensearch_status["state"] == "healthy"
        else "fallback"
    )
    runtime_health = _runtime_health_from_opensearch(opensearch_state, alerts_source)
    fallback_reason = opensearch_status["reason"] if alerts_source == "fallback" and opensearch_status else "Live alert source is unavailable."
    primary_remediation_hint = _remediation_hint_for("opensearch", opensearch_state or "degraded")

    services = []
    for integration in integrations:
        if integration["id"] not in {"opensearch", "wazuh"}:
            continue
        services.append({
            "id": integration["id"],
            "name": integration["name"],
            "status": _runtime_status_from_health_state(integration["state"]),
            "configured": integration["state"] != "misconfigured",
            "enabled": integration["enabled"],
            "url": str(integration["config"].get("manager_url") or integration["config"].get("base_url") or integration["config"].get("host") or ""),
            "message": integration["reason"] or "Unknown state",
            "using_fallback": integration["id"] == "opensearch" and alerts_source == "fallback",
            "reason": integration["reason"],
            "remediation_hint": _remediation_hint_for(integration["id"], integration["state"]),
            "last_checked_at": integration["last_checked_at"],
            "last_success_at": integration["last_success_at"],
        })

    return {
        "mode": "desktop" if is_desktop_runtime() else "web",
        "database": get_database_engine_label(settings.DATABASE_URL),
        "config_source": "electron-secure-config" if desktop_config_service.is_desktop_config_available() else "environment",
        "degraded": alerts_source == "fallback",
        "alerts_source": alerts_source,
        "default_ai_model": by_id.get("ai_default", {}).get("config", {}).get("provider", settings.DEFAULT_AI_MODEL),
        "desktop": is_desktop_runtime(),
        "runtime_health": runtime_health,
        "fallback_active": alerts_source == "fallback",
        "fallback_reason": fallback_reason,
        "primary_remediation_hint": primary_remediation_hint,
        "ownership": desktop_config_service.get_config_ownership(),
        "services": services,
    }
