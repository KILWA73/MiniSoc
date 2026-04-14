import logging
from datetime import datetime, timedelta, timezone
from typing import Any

from opensearchpy import OpenSearch, exceptions

from app.core.config import settings
from app.core.url_safety import validate_host_port_for_service


logger = logging.getLogger(__name__)
CONNECTION_RECHECK_TTL = timedelta(seconds=30)
ALLOWED_SEVERITIES = {"critical", "high", "medium", "low"}
ALLOWED_STATUSES = {"new", "acknowledged", "investigating", "resolved"}


class OpenSearchService:
    def __init__(self, host: str | None = None, port: int | None = None):
        self.host = host or settings.OPEN_SEARCH_HOST
        self.port = port or settings.OPEN_SEARCH_PORT
        self.index_name = "wazuh-alerts-*"
        use_ssl = settings.OPEN_SEARCH_USE_SSL
        verify_certs = settings.OPEN_SEARCH_VERIFY_CERTS if use_ssl else False
        ssl_assert_hostname = settings.OPEN_SEARCH_SSL_ASSERT_HOSTNAME if verify_certs else False
        if not use_ssl or not verify_certs:
            logger.warning(
                "OpenSearch TLS hardening is disabled (use_ssl=%s, verify_certs=%s). "
                "Enable both outside local development.",
                use_ssl,
                verify_certs,
            )
        self.client = OpenSearch(
            hosts=[{"host": self.host, "port": self.port}],
            http_compress=True,
            use_ssl=use_ssl,
            verify_certs=verify_certs,
            ssl_assert_hostname=ssl_assert_hostname,
            ssl_show_warn=settings.OPEN_SEARCH_SSL_SHOW_WARN,
            timeout=settings.OPEN_SEARCH_TIMEOUT_SECONDS,
            max_retries=1,
            retry_on_timeout=False,
        )
        self.is_connected: bool | None = None
        self.last_connection_check: datetime | None = None

    def _ensure_connection(self) -> bool:
        now = datetime.now(timezone.utc)
        if (
            self.last_connection_check is not None
            and self.is_connected is not None
            and now - self.last_connection_check < CONNECTION_RECHECK_TTL
        ):
            return self.is_connected

        self.last_connection_check = now
        try:
            validate_host_port_for_service(
                self.host,
                port=self.port,
                use_ssl=settings.OPEN_SEARCH_USE_SSL,
                service_name="OpenSearch",
            )
            self.is_connected = bool(self.client.ping())
        except Exception as exc:
            logger.warning("OpenSearch unavailable, using fallback alerts: %s", exc)
            self.is_connected = False
        return self.is_connected

    def _normalize_enum(self, *, value: Any, allowed: set[str], fallback: str, field_name: str, alert_id: str) -> str:
        normalized = str(value or "").strip().lower()
        if normalized in allowed:
            return normalized
        if normalized:
            logger.warning(
                "OpenSearch alert %s has unknown %s=%r; normalized to %s.",
                alert_id,
                field_name,
                value,
                fallback,
            )
        return fallback

    def _normalize_severity(self, alert_id: str, source: dict[str, Any]) -> str:
        value = source.get("severity")
        if value is None:
            level = source.get("rule", {}).get("level")
            if isinstance(level, int):
                if level >= 12:
                    return "critical"
                if level >= 8:
                    return "high"
                if level >= 4:
                    return "medium"
                return "low"
        return self._normalize_enum(
            value=value,
            allowed=ALLOWED_SEVERITIES,
            fallback="low",
            field_name="severity",
            alert_id=alert_id,
        )

    def _normalize_source(self, alert_id: str, source: dict[str, Any]) -> dict[str, Any]:
        return {
            "id": alert_id,
            "severity": self._normalize_severity(alert_id, source),
            "rule": source.get("rule", {}).get("description", "Unknown Rule"),
            "srcIp": source.get("data", {}).get("srcip"),
            "dstIp": source.get("data", {}).get("dstip"),
            "host": source.get("agent", {}).get("name", "unknown"),
            "timestamp": source.get("@timestamp") or source.get("timestamp"),
            "status": self._normalize_enum(
                value=source.get("status"),
                allowed=ALLOWED_STATUSES,
                fallback="new",
                field_name="status",
                alert_id=alert_id,
            ),
            "logType": source.get("decoder", {}).get("name") or source.get("location"),
            "mitre": [],
        }

    def fetch_alerts(self, severity: str | None = None, size: int = 100) -> list[dict[str, Any]]:
        if not self._ensure_connection():
            alerts = self._get_mock_alerts()
            return [alert for alert in alerts if severity in (None, "all", alert["severity"])]

        query = {
            "size": size,
            "query": {"match_all": {}},
            "sort": [{"@timestamp": {"order": "desc"}}],
        }
        if severity and severity != "all":
            query["query"] = {"match": {"severity": severity}}

        try:
            response = self.client.search(body=query, index=self.index_name)
            hits = response.get("hits", {}).get("hits", [])
            return [self._normalize_source(hit.get("_id"), hit.get("_source", {})) for hit in hits]
        except exceptions.NotFoundError:
            logger.warning("OpenSearch index not found, using fallback alerts.")
            self.is_connected = False
            return self._get_mock_alerts()
        except Exception as exc:
            logger.error("Failed to fetch alerts from OpenSearch: %s", exc)
            self.is_connected = False
            return self._get_mock_alerts()

    def describe_status(self) -> dict[str, Any]:
        scheme = "https" if settings.OPEN_SEARCH_USE_SSL else "http"
        connected = self._ensure_connection()
        return {
            "id": "opensearch",
            "name": "OpenSearch Indexer",
            "status": "ok" if connected else "degraded",
            "configured": True,
            "enabled": True,
            "url": f"{scheme}://{self.host}:{self.port}",
            "message": (
                "Live alert ingestion is active."
                if connected
                else "OpenSearch is unavailable. MiniSOC is serving fallback alerts."
            ),
            "using_fallback": not connected,
        }

    def _get_mock_alerts(self) -> list[dict[str, Any]]:
        return [
            {
                "id": "ALT-1104",
                "severity": "critical",
                "rule": "SSH Brute Force - Multiple Failures",
                "srcIp": "185.220.101.45",
                "dstIp": "10.0.1.12",
                "host": "us-prod-dc01",
                "timestamp": "2026-04-06 17:42:03",
                "status": "new",
                "logType": "auth",
                "mitre": [{"id": "T1110", "name": "Brute Force", "tactic": "Credential Access"}],
            },
            {
                "id": "ALT-1103",
                "severity": "critical",
                "rule": "Malware C2 Beacon Detected",
                "srcIp": "45.33.32.156",
                "dstIp": "10.0.1.5",
                "host": "eu-core-rtr",
                "timestamp": "2026-04-06 17:38:11",
                "status": "investigating",
                "logType": "suricata",
                "mitre": [{"id": "T1071", "name": "Application Layer Protocol", "tactic": "Command and Control"}],
            },
            {
                "id": "ALT-1102",
                "severity": "high",
                "rule": "Privileged Account Lateral Movement",
                "srcIp": "10.0.2.4",
                "dstIp": "10.0.1.20",
                "host": "ap-backup-db",
                "timestamp": "2026-04-06 17:30:55",
                "status": "new",
                "logType": "wazuh",
                "mitre": [{"id": "T1021", "name": "Remote Services", "tactic": "Lateral Movement"}],
            },
            {
                "id": "ALT-1099",
                "severity": "medium",
                "rule": "Port Scan Detected (Nmap SYN)",
                "srcIp": "92.118.160.5",
                "dstIp": "10.0.1.0/24",
                "host": "us-prod-dc01",
                "timestamp": "2026-04-06 17:08:00",
                "status": "new",
                "logType": "suricata",
                "mitre": [{"id": "T1046", "name": "Network Service Discovery", "tactic": "Discovery"}],
            },
            {
                "id": "ALT-1094",
                "severity": "critical",
                "rule": "Ransomware File Extension Pattern",
                "srcIp": "10.0.3.2",
                "dstIp": "10.0.3.50",
                "host": "eu-core-rtr",
                "timestamp": "2026-04-06 16:22:11",
                "status": "new",
                "logType": "wazuh",
                "mitre": [{"id": "T1486", "name": "Data Encrypted for Impact", "tactic": "Impact"}],
            },
        ]


opensearch_client = OpenSearchService()
