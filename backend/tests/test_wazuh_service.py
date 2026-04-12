import unittest
from unittest.mock import MagicMock, patch

from app.services.wazuh_service import WazuhService


class WazuhServiceTests(unittest.TestCase):
    def test_describe_status_is_disabled_without_credentials(self) -> None:
        service = WazuhService(
            base_url="http://localhost:55000",
            username="",
            password="",
            verify_ssl=False,
            timeout_seconds=5,
        )

        status = service.describe_status()

        self.assertEqual(status["status"], "disabled")
        self.assertIn("Configure Wazuh API credentials", status["message"])

    @patch("app.services.wazuh_service.requests.get")
    @patch("app.services.wazuh_service.requests.post")
    def test_describe_status_reports_manager_and_agent_telemetry(self, mock_post, mock_get) -> None:
        auth_response = MagicMock()
        auth_response.json.return_value = {"data": {"token": "jwt-token"}}
        auth_response.raise_for_status.return_value = None
        mock_post.return_value = auth_response

        manager_response = MagicMock()
        manager_response.json.return_value = {
            "data": {
                "affected_items": [
                    {"analysisd": "running", "remoted": "running", "authd": "stopped"}
                ]
            }
        }
        manager_response.raise_for_status.return_value = None

        agents_response = MagicMock()
        agents_response.json.return_value = {
            "data": {
                "connection": {
                    "active": 17,
                    "disconnected": 2,
                    "pending": 1,
                    "never_connected": 0,
                    "total": 20,
                },
                "configuration": {"synced": 19, "not_synced": 1},
            }
        }
        agents_response.raise_for_status.return_value = None

        mock_get.side_effect = [manager_response, agents_response]

        service = WazuhService(
            base_url="http://localhost:55000",
            username="wazuh-api",
            password="WazuhPassword123!",
            verify_ssl=False,
            timeout_seconds=5,
        )

        status = service.describe_status()

        self.assertEqual(status["status"], "ok")
        self.assertIn("17 active agents", status["message"])
        self.assertIn("2 disconnected", status["message"])
        self.assertIn("2 manager daemons running", status["message"])
        mock_post.assert_called_once()
        self.assertEqual(mock_get.call_count, 2)

    @patch("app.services.wazuh_service.requests.post")
    def test_describe_status_degrades_when_authentication_fails(self, mock_post) -> None:
        failing_response = MagicMock()
        failing_response.raise_for_status.side_effect = RuntimeError("auth failed")
        mock_post.return_value = failing_response

        service = WazuhService(
            base_url="http://localhost:55000",
            username="wazuh-api",
            password="bad-password",
            verify_ssl=False,
            timeout_seconds=5,
        )

        status = service.describe_status()

        self.assertEqual(status["status"], "degraded")
        self.assertIn("could not be retrieved", status["message"])

