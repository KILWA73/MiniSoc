import unittest
from unittest.mock import patch

from app.core.url_safety import UnsafeServiceURL, validate_url_for_service


class UrlSafetyTests(unittest.TestCase):
    def test_rejects_metadata_link_local_and_non_http_urls(self) -> None:
        with self.assertRaises(UnsafeServiceURL):
            validate_url_for_service("http://169.254.169.254/latest/meta-data", service_name="test")
        with self.assertRaises(UnsafeServiceURL):
            validate_url_for_service("file:///tmp/secrets", service_name="test")

    def test_allows_loopback_when_private_targets_are_enabled(self) -> None:
        self.assertEqual(
            validate_url_for_service(
                "http://127.0.0.1:11434",
                service_name="ollama",
                allow_private=True,
            ),
            "http://127.0.0.1:11434",
        )

    @patch("app.core.url_safety._resolve_host")
    def test_rejects_private_targets_when_private_addresses_are_disabled(self, mock_resolve_host) -> None:
        import ipaddress

        mock_resolve_host.return_value = {ipaddress.ip_address("10.0.0.5")}
        with self.assertRaises(UnsafeServiceURL):
            validate_url_for_service(
                "http://internal.example",
                service_name="production-test",
                allow_private=False,
            )
