from unittest.mock import patch

from fastapi import HTTPException
from test_support import APITestCase

from app.repositories import runtime_integration_configs
from app.services import admin_service, integration_control_service


class AdminConfigConcurrencyTests(APITestCase):
    def test_sequential_partial_integration_updates_preserve_unrelated_fields(self) -> None:
        headers = self.auth_headers()

        first = self.client.put(
            "/api/admin/integrations/opensearch",
            json={"config": {"timeout_seconds": 6}},
            headers=headers,
        )
        self.assertEqual(first.status_code, 200, first.text)

        second = self.client.put(
            "/api/admin/integrations/opensearch",
            json={"config": {"ssl_show_warn": True}},
            headers=headers,
        )
        self.assertEqual(second.status_code, 200, second.text)
        payload = second.json()
        self.assertEqual(payload["config"]["timeout_seconds"], 6)
        self.assertEqual(payload["config"]["ssl_show_warn"], True)

    def test_integration_test_does_not_override_disabled_state(self) -> None:
        headers = self.auth_headers()
        self.client.post(
            "/api/admin/integrations/opensearch/toggle",
            json={"enabled": True},
            headers=headers,
        )

        def simulate_overlap(config):
            record = runtime_integration_configs.get_by_id(self.db, "opensearch")
            assert record is not None
            record.enabled = False
            record.status = "disabled"
            record.status_reason = "Disabled by overlapping admin action."
            self.db.commit()
            return "healthy", "OpenSearch ping succeeded."

        with patch("app.services.integration_control_service._test_opensearch", side_effect=simulate_overlap):
            response = self.client.post("/api/admin/integrations/opensearch/test", headers=headers)

        self.assertEqual(response.status_code, 200, response.text)
        payload = response.json()
        self.assertEqual(payload["state"], "disabled")
        self.assertIn("disabled", payload["reason"].lower())

    def test_ensure_defaults_remains_idempotent(self) -> None:
        integration_control_service.ensure_defaults(self.db)
        integration_control_service.ensure_defaults(self.db)
        rows = runtime_integration_configs.list_all(self.db)
        self.assertGreaterEqual(len(rows), 6)

    def test_admin_lockout_protection_keeps_one_active_admin(self) -> None:
        admin = self.login()["user"]
        with self.assertRaises(HTTPException) as ctx:
            admin_service.update_user(
                self.db,
                user_id=admin["id"],
                full_name=None,
                role_name="viewer",
                is_active=True,
                password=None,
                actor_id="external-admin-actor",
            )
        self.assertEqual(ctx.exception.status_code, 400)
        self.assertIn("At least one active admin", str(ctx.exception.detail))
