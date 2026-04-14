from __future__ import annotations

from fastapi import HTTPException, status

from app.core.config import settings
from app.core.runtime import get_backend_log_path, get_desktop_config_path, is_desktop_runtime


def is_desktop_config_available() -> bool:
    return is_desktop_runtime() and get_desktop_config_path() is not None


def get_config_ownership() -> dict[str, str]:
    if is_desktop_runtime():
        return {
            "mode": "desktop",
            "bootstrap_config_owner": "electron-secure-config",
            "runtime_integration_owner": "electron-secure-config",
            "secrets_owner": "electron-secure-config",
            "ui_preferences_owner": "frontend-ui",
        }

    return {
        "mode": "web",
        "bootstrap_config_owner": "backend-environment",
        "runtime_integration_owner": "runtime-integration-db",
        "secrets_owner": "runtime-integration-db",
        "ui_preferences_owner": "frontend-ui",
    }


def get_admin_view() -> dict:
    backend_log_path = get_backend_log_path()
    config_path = get_desktop_config_path()

    return {
        "desktop_enabled": is_desktop_runtime(),
        "mode": "desktop" if is_desktop_runtime() else "web",
        "ownership": get_config_ownership(),
        "config_path": str(config_path) if config_path else None,
        "backend_log_path": str(backend_log_path) if backend_log_path else None,
        "seeded_admin_email": settings.DEMO_ADMIN_EMAIL,
        "demo_admin_password_configured": bool(settings.DEMO_ADMIN_PASSWORD),
        "default_ai_model": settings.DEFAULT_AI_MODEL,
        "open_search_host": settings.OPEN_SEARCH_HOST,
        "open_search_port": settings.OPEN_SEARCH_PORT,
        "open_search_use_ssl": settings.OPEN_SEARCH_USE_SSL,
        "open_search_verify_certs": settings.OPEN_SEARCH_VERIFY_CERTS,
        "open_search_ssl_assert_hostname": settings.OPEN_SEARCH_SSL_ASSERT_HOSTNAME,
        "open_search_ssl_show_warn": settings.OPEN_SEARCH_SSL_SHOW_WARN,
        "open_search_timeout_seconds": settings.OPEN_SEARCH_TIMEOUT_SECONDS,
        "wazuh_manager_url": settings.WAZUH_MANAGER_URL,
        "wazuh_api_username": settings.WAZUH_API_USERNAME,
        "wazuh_api_password_configured": bool(settings.WAZUH_API_PASSWORD),
        "wazuh_api_verify_ssl": settings.WAZUH_API_VERIFY_SSL,
        "wazuh_api_timeout_seconds": settings.WAZUH_API_TIMEOUT_SECONDS,
        "ollama_base_url": settings.OLLAMA_BASE_URL,
        "groq_api_key_configured": bool(settings.GROQ_API_KEY),
        "gemini_api_key_configured": bool(settings.GEMINI_API_KEY),
        "restart_required": is_desktop_runtime(),
        "setup_completed": True,
        "secrets_protected": is_desktop_runtime(),
        "insecure_storage_allowed": False,
    }


def update_config(*, payload: dict[str, object]) -> dict:
    if is_desktop_runtime():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Desktop configuration is managed through the Electron secure runtime channel.",
        )

    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Desktop configuration updates are only available in desktop mode.",
    )
