from __future__ import annotations

import logging
from datetime import datetime, timedelta, timezone
from typing import Any

import requests
import urllib3

from app.core.config import settings
from app.core.url_safety import validate_url_for_service


logger = logging.getLogger(__name__)
STATUS_CACHE_TTL = timedelta(seconds=30)
TOKEN_CACHE_TTL = timedelta(minutes=10)


class WazuhService:
    def __init__(
        self,
        *,
        base_url: str | None = None,
        username: str | None = None,
        password: str | None = None,
        verify_ssl: bool | None = None,
        timeout_seconds: float | None = None,
    ):
        self.base_url = (base_url or settings.WAZUH_MANAGER_URL).rstrip("/")
        self.username = username if username is not None else settings.WAZUH_API_USERNAME
        self.password = password if password is not None else settings.WAZUH_API_PASSWORD
        self.verify_ssl = settings.WAZUH_API_VERIFY_SSL if verify_ssl is None else verify_ssl
        self.timeout_seconds = settings.WAZUH_API_TIMEOUT_SECONDS if timeout_seconds is None else timeout_seconds
        self._token: str | None = None
        self._token_expires_at: datetime | None = None
        self._status_cache: dict[str, Any] | None = None
        self._status_cached_at: datetime | None = None

        if not self.verify_ssl:
            urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

    def _configured(self) -> bool:
        return bool(self.base_url and self.username and self.password)

    def _safe_base_url(self) -> str:
        return validate_url_for_service(self.base_url, service_name="Wazuh")

    def _token_is_fresh(self) -> bool:
        return (
            self._token is not None
            and self._token_expires_at is not None
            and datetime.now(timezone.utc) < self._token_expires_at
        )

    def _get_token(self) -> str:
        if self._token_is_fresh():
            return self._token or ""

        response = requests.post(
            f"{self._safe_base_url()}/security/user/authenticate",
            auth=(self.username, self.password),
            headers={"Content-Type": "application/json"},
            timeout=self.timeout_seconds,
            verify=self.verify_ssl,
            allow_redirects=False,
        )
        response.raise_for_status()
        payload = response.json()
        token = payload.get("data", {}).get("token")
        if not token:
            raise RuntimeError("Wazuh API did not return a JWT token")
        self._token = token
        self._token_expires_at = datetime.now(timezone.utc) + TOKEN_CACHE_TTL
        return token

    def _request(self, endpoint: str) -> dict[str, Any]:
        token = self._get_token()
        response = requests.get(
            f"{self._safe_base_url()}{endpoint}",
            headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
            timeout=self.timeout_seconds,
            verify=self.verify_ssl,
            allow_redirects=False,
        )
        response.raise_for_status()
        return response.json()

    def _cache_is_fresh(self) -> bool:
        return (
            self._status_cache is not None
            and self._status_cached_at is not None
            and datetime.now(timezone.utc) - self._status_cached_at < STATUS_CACHE_TTL
        )

    def get_status_snapshot(self, *, force: bool = False) -> dict[str, Any]:
        if not self._configured():
            return {
                "connected": False,
                "reason": "credentials_missing",
                "manager_url": self.base_url or None,
            }

        if not force and self._cache_is_fresh():
            return self._status_cache or {}

        manager_status = self._request("/manager/status?pretty=true")
        agents_summary = self._request("/agents/summary/status?pretty=true")

        processes = manager_status.get("data", {}).get("affected_items", [{}])
        process_map = processes[0] if processes else {}
        connection = agents_summary.get("data", {}).get("connection", {})
        configuration = agents_summary.get("data", {}).get("configuration", {})

        snapshot = {
            "connected": True,
            "reason": "ok",
            "manager_url": self.base_url,
            "running_processes": sum(1 for state in process_map.values() if state == "running"),
            "stopped_processes": sum(1 for state in process_map.values() if state != "running"),
            "active_agents": connection.get("active", 0),
            "disconnected_agents": connection.get("disconnected", 0),
            "pending_agents": connection.get("pending", 0),
            "never_connected_agents": connection.get("never_connected", 0),
            "total_agents": connection.get("total", 0),
            "synced_agents": configuration.get("synced", 0),
            "not_synced_agents": configuration.get("not_synced", 0),
            "process_map": process_map,
        }
        self._status_cache = snapshot
        self._status_cached_at = datetime.now(timezone.utc)
        return snapshot

    def describe_status(self) -> dict[str, Any]:
        if not self.base_url:
            return {
                "id": "wazuh",
                "name": "Wazuh Manager",
                "status": "disabled",
                "configured": False,
                "enabled": False,
                "url": None,
                "message": "Wazuh API telemetry is disabled.",
                "using_fallback": False,
            }

        if not self._configured():
            return {
                "id": "wazuh",
                "name": "Wazuh Manager",
                "status": "disabled",
                "configured": False,
                "enabled": False,
                "url": self.base_url,
                "message": "Configure Wazuh API credentials to enable manager and agent telemetry.",
                "using_fallback": False,
            }

        try:
            snapshot = self.get_status_snapshot()
            return {
                "id": "wazuh",
                "name": "Wazuh Manager",
                "status": "ok",
                "configured": True,
                "enabled": True,
                "url": self.base_url,
                "message": (
                    f"{snapshot['active_agents']} active agents // "
                    f"{snapshot['disconnected_agents']} disconnected // "
                    f"{snapshot['running_processes']} manager daemons running"
                ),
                "using_fallback": False,
            }
        except Exception as exc:
            logger.warning("Wazuh manager telemetry unavailable: %s", exc)
            self._status_cache = None
            self._status_cached_at = None
            self._token = None
            self._token_expires_at = None
            return {
                "id": "wazuh",
                "name": "Wazuh Manager",
                "status": "degraded",
                "configured": True,
                "enabled": True,
                "url": self.base_url,
                "message": "Wazuh API credentials are configured, but telemetry could not be retrieved.",
                "using_fallback": False,
            }


wazuh_client = WazuhService()
