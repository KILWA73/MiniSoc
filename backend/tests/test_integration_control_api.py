from test_support import APITestCase


class IntegrationControlApiTests(APITestCase):
    def test_integration_list_exposes_operator_semantics(self) -> None:
        response = self.client.get("/api/admin/integrations", headers=self.auth_headers())
        self.assertEqual(response.status_code, 200, response.text)
        items = response.json()
        self.assertGreater(len(items), 0)

        sample = items[0]
        self.assertIn(sample["state"], {"healthy", "degraded", "misconfigured", "disabled"})
        self.assertIn(sample["actionability"], {"ready", "requires_config", "attention", "disabled"})
        self.assertIn("remediation_hint", sample)
        self.assertIn("supports_test_connection", sample)
        self.assertIn(sample["category"], {"runtime", "integrations", "ai_providers", "threat_intel", "notifications"})

    def test_integration_test_response_exposes_remediation_hint(self) -> None:
        response = self.client.post("/api/admin/integrations/wazuh/test", headers=self.auth_headers())
        self.assertEqual(response.status_code, 200, response.text)
        payload = response.json()
        self.assertIn(payload["state"], {"healthy", "degraded", "misconfigured", "disabled"})
        self.assertIn("reason", payload)
        self.assertIn("checked_at", payload)
        self.assertIn("remediation_hint", payload)
