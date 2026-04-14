from test_support import APITestCase


class AdminDesktopConfigTests(APITestCase):
    def test_desktop_config_exposes_runtime_flags_needed_by_admin_ui(self) -> None:
        headers = self.auth_headers()
        response = self.client.get("/api/admin/desktop-config", headers=headers)
        self.assertEqual(response.status_code, 200, response.text)
        payload = response.json()
        self.assertIn("open_search_ssl_show_warn", payload)
        self.assertIn("wazuh_api_timeout_seconds", payload)
        self.assertIn("setup_completed", payload)
        self.assertIn("secrets_protected", payload)
        self.assertIn("ownership", payload)
        self.assertEqual(payload["ownership"]["mode"], "web")
        self.assertEqual(payload["ownership"]["runtime_integration_owner"], "runtime-integration-db")
        self.assertIsInstance(payload["open_search_ssl_show_warn"], bool)
        self.assertIsInstance(payload["wazuh_api_timeout_seconds"], (int, float))
