import unittest
from unittest.mock import MagicMock, patch

from app.services.opensearch_service import OpenSearchService


class OpenSearchServiceTests(unittest.TestCase):
    @patch("app.services.opensearch_service.OpenSearch")
    def test_service_does_not_ping_during_initialization(self, mock_opensearch) -> None:
        mock_client = MagicMock()
        mock_opensearch.return_value = mock_client

        OpenSearchService(host="localhost", port=9200)

        mock_client.ping.assert_not_called()

    @patch("app.services.opensearch_service.OpenSearch")
    @patch("app.services.opensearch_service.validate_host_port_for_service")
    def test_fetch_alerts_falls_back_when_connection_fails(self, mock_validate_url, mock_opensearch) -> None:
        mock_client = MagicMock()
        mock_client.ping.side_effect = RuntimeError("connection refused")
        mock_opensearch.return_value = mock_client
        service = OpenSearchService(host="localhost", port=9200)

        alerts = service.fetch_alerts()

        self.assertGreater(len(alerts), 0)
        mock_client.ping.assert_called_once()
        self.assertFalse(service.is_connected)

    @patch("app.services.opensearch_service.OpenSearch")
    @patch("app.services.opensearch_service.validate_host_port_for_service")
    def test_normalizes_unknown_severity_and_status(self, mock_validate_url, mock_opensearch) -> None:
        mock_client = MagicMock()
        mock_client.ping.return_value = True
        mock_client.search.return_value = {
            "hits": {
                "hits": [
                    {
                        "_id": "ALT-X",
                        "_source": {
                            "severity": "notice",
                            "status": "triaged",
                            "rule": {"description": "Unknown mapped values"},
                        },
                    }
                ]
            }
        }
        mock_opensearch.return_value = mock_client

        service = OpenSearchService(host="localhost", port=9200)
        alerts = service.fetch_alerts()

        self.assertEqual(alerts[0]["severity"], "low")
        self.assertEqual(alerts[0]["status"], "new")
