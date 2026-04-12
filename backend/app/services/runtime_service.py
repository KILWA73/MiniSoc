from __future__ import annotations

from app.core.config import settings
from app.core.runtime import get_database_engine_label, is_desktop_runtime
from app.services import desktop_config_service
from app.services.opensearch_service import opensearch_client
from app.services.wazuh_service import wazuh_client


def get_runtime_status() -> dict:
    opensearch_status = opensearch_client.describe_status()
    wazuh_status = wazuh_client.describe_status()
    alerts_source = "opensearch" if opensearch_status["status"] == "ok" else "fallback"
    return {
        "mode": "desktop" if is_desktop_runtime() else "web",
        "database": get_database_engine_label(settings.DATABASE_URL),
        "config_source": "electron-secure-config" if desktop_config_service.is_desktop_config_available() else "environment",
        "degraded": alerts_source == "fallback",
        "alerts_source": alerts_source,
        "default_ai_model": settings.DEFAULT_AI_MODEL,
        "desktop": is_desktop_runtime(),
        "services": [opensearch_status, wazuh_status],
    }
