from unittest.mock import patch

from app.core.config import settings
from app.core.runtime import get_database_engine_label

from test_support import APITestCase


class WorkflowApiTests(APITestCase):
    @patch("app.services.alert_service.opensearch_client.fetch_alerts")
    def test_dashboard_endpoints_reuse_recent_alert_sync(self, mock_fetch_alerts) -> None:
        mock_fetch_alerts.return_value = self.sample_alerts()
        headers = self.auth_headers()

        summary_response = self.client.get("/api/dashboard/summary", headers=headers)
        timeline_response = self.client.get("/api/dashboard/timeline", headers=headers)
        top_sources_response = self.client.get("/api/dashboard/top-sources", headers=headers)
        highlights_response = self.client.get("/api/alerts/", headers=headers, params={"status": "new"})

        self.assertEqual(summary_response.status_code, 200, summary_response.text)
        self.assertEqual(timeline_response.status_code, 200, timeline_response.text)
        self.assertEqual(top_sources_response.status_code, 200, top_sources_response.text)
        self.assertEqual(highlights_response.status_code, 200, highlights_response.text)
        self.assertEqual(mock_fetch_alerts.call_count, 1)

    @patch("app.services.alert_service.opensearch_client.fetch_alerts")
    def test_alert_to_incident_updates_dashboard_and_audit_log(self, mock_fetch_alerts) -> None:
        mock_fetch_alerts.return_value = self.sample_alerts()
        headers = self.auth_headers()

        alerts_response = self.client.get("/api/alerts/", headers=headers)
        self.assertEqual(alerts_response.status_code, 200, alerts_response.text)
        self.assertEqual(len(alerts_response.json()), 2)

        status_response = self.client.patch(
            "/api/alerts/ALT-9000/status",
            headers=headers,
            json={"status": "acknowledged"},
        )
        self.assertEqual(status_response.status_code, 200, status_response.text)
        self.assertEqual(status_response.json()["status"], "acknowledged")

        incident_response = self.client.post(
            "/api/alerts/ALT-9000/convert-to-incident",
            headers=headers,
        )
        self.assertEqual(incident_response.status_code, 200, incident_response.text)
        incident_id = incident_response.json()["incident_id"]

        dashboard_response = self.client.get("/api/dashboard/summary", headers=headers)
        self.assertEqual(dashboard_response.status_code, 200, dashboard_response.text)
        summary = dashboard_response.json()
        self.assertEqual(summary["total_alerts"], 2)
        self.assertEqual(summary["critical_alerts"], 1)
        self.assertEqual(summary["open_incidents"], 1)

        incidents_response = self.client.get("/api/incidents/", headers=headers)
        self.assertEqual(incidents_response.status_code, 200, incidents_response.text)
        self.assertEqual(incidents_response.json()[0]["id"], incident_id)

        audit_response = self.client.get("/api/admin/audit-logs", headers=headers)
        self.assertEqual(audit_response.status_code, 200, audit_response.text)
        actions = {entry["action"] for entry in audit_response.json()}
        self.assertIn("alert.status_updated", actions)
        self.assertIn("incident.created_from_alert", actions)

    @patch("app.services.alert_service.opensearch_client.fetch_alerts")
    def test_viewer_cannot_mutate_alerts(self, mock_fetch_alerts) -> None:
        mock_fetch_alerts.return_value = self.sample_alerts()
        self.create_user(
            email="viewer.alerts@minisoc.local",
            full_name="Alerts Viewer",
            role_name="viewer",
            password="ViewerAlerts123!",
        )
        viewer_headers = self.auth_headers(email="viewer.alerts@minisoc.local", password="ViewerAlerts123!")

        prime_response = self.client.get("/api/alerts/", headers=viewer_headers)
        self.assertEqual(prime_response.status_code, 200, prime_response.text)

        status_response = self.client.patch(
            "/api/alerts/ALT-9000/status",
            headers=viewer_headers,
            json={"status": "acknowledged"},
        )
        self.assertEqual(status_response.status_code, 403, status_response.text)
        self.assertEqual(status_response.json()["detail"], "Operation not permitted")

    @patch("app.services.alert_service.opensearch_client.fetch_alerts")
    def test_incident_note_and_close_flow(self, mock_fetch_alerts) -> None:
        mock_fetch_alerts.return_value = self.sample_alerts()
        headers = self.auth_headers()

        convert_response = self.client.post(
            "/api/alerts/ALT-9000/convert-to-incident",
            headers=headers,
        )
        self.assertEqual(convert_response.status_code, 200, convert_response.text)
        incident_id = convert_response.json()["incident_id"]

        note_response = self.client.post(
            f"/api/incidents/{incident_id}/notes",
            headers=headers,
            json={"body": "Containment initiated and host isolated."},
        )
        self.assertEqual(note_response.status_code, 200, note_response.text)
        self.assertEqual(len(note_response.json()["notes"]), 1)

        close_response = self.client.post(
            f"/api/incidents/{incident_id}/close",
            headers=headers,
        )
        self.assertEqual(close_response.status_code, 200, close_response.text)
        self.assertEqual(close_response.json()["status"], "closed")

    @patch("app.services.alert_service.opensearch_client.fetch_alerts")
    def test_incident_create_and_update_reject_unknown_assignee(self, mock_fetch_alerts) -> None:
        mock_fetch_alerts.return_value = self.sample_alerts()
        headers = self.auth_headers()

        alerts_response = self.client.get("/api/alerts/", headers=headers)
        self.assertEqual(alerts_response.status_code, 200, alerts_response.text)

        create_response = self.client.post(
            "/api/incidents/",
            headers=headers,
            json={
                "title": "Unknown assignee validation",
                "severity": "high",
                "description": "Should fail validation",
                "assignee_id": "missing-user-id",
                "source_alert_id": "ALT-9000",
            },
        )
        self.assertEqual(create_response.status_code, 404, create_response.text)
        self.assertEqual(create_response.json()["detail"], "Assignee not found")

        convert_response = self.client.post("/api/alerts/ALT-9000/convert-to-incident", headers=headers)
        self.assertEqual(convert_response.status_code, 200, convert_response.text)
        incident_id = convert_response.json()["incident_id"]

        update_response = self.client.patch(
            f"/api/incidents/{incident_id}",
            headers=headers,
            json={"assignee_id": "missing-user-id"},
        )
        self.assertEqual(update_response.status_code, 404, update_response.text)
        self.assertEqual(update_response.json()["detail"], "Assignee not found")

    def test_admin_user_crud_flow(self) -> None:
        headers = self.auth_headers()

        create_response = self.client.post(
            "/api/admin/users",
            headers=headers,
            json={
                "email": "analyst@minisoc.local",
                "full_name": "SOC Analyst",
                "role": "analyst",
                "password": "AnalystPass123!",
            },
        )
        self.assertEqual(create_response.status_code, 200, create_response.text)
        created_user = create_response.json()
        self.assertEqual(created_user["role"], "analyst")

        update_response = self.client.patch(
            f"/api/admin/users/{created_user['id']}",
            headers=headers,
            json={"role": "viewer", "is_active": False},
        )
        self.assertEqual(update_response.status_code, 200, update_response.text)
        self.assertEqual(update_response.json()["role"], "viewer")
        self.assertFalse(update_response.json()["is_active"])

    def test_admin_user_update_protects_self_and_last_active_admin(self) -> None:
        login_payload = self.login()
        headers = {"Authorization": f"Bearer {login_payload['access_token']}"}
        admin_id = login_payload["user"]["id"]

        self_deactivate = self.client.patch(
            f"/api/admin/users/{admin_id}",
            headers=headers,
            json={"is_active": False},
        )
        self.assertEqual(self_deactivate.status_code, 400, self_deactivate.text)

        self_demote = self.client.patch(
            f"/api/admin/users/{admin_id}",
            headers=headers,
            json={"role": "viewer"},
        )
        self.assertEqual(self_demote.status_code, 400, self_demote.text)

    def test_admin_user_validation_rejects_invalid_email_and_password_length(self) -> None:
        headers = self.auth_headers()

        response = self.client.post(
            "/api/admin/users",
            headers=headers,
            json={
                "email": "not-an-email",
                "full_name": "Bad Payload",
                "role": "analyst",
                "password": "x" * 73,
            },
        )

        self.assertEqual(response.status_code, 422, response.text)

    @patch("app.services.alert_service.opensearch_client.fetch_alerts")
    def test_incident_note_audit_log_does_not_store_note_body(self, mock_fetch_alerts) -> None:
        mock_fetch_alerts.return_value = self.sample_alerts()
        headers = self.auth_headers()
        convert_response = self.client.post("/api/alerts/ALT-9000/convert-to-incident", headers=headers)
        self.assertEqual(convert_response.status_code, 200, convert_response.text)
        incident_id = convert_response.json()["incident_id"]

        note_body = "Sensitive containment detail that should not be copied into audit logs."
        note_response = self.client.post(
            f"/api/incidents/{incident_id}/notes",
            headers=headers,
            json={"body": note_body},
        )
        self.assertEqual(note_response.status_code, 200, note_response.text)

        audit_response = self.client.get("/api/admin/audit-logs", headers=headers)
        self.assertEqual(audit_response.status_code, 200, audit_response.text)
        note_entries = [
            entry for entry in audit_response.json()
            if entry["action"] == "incident.note_added"
        ]
        self.assertEqual(len(note_entries), 1)
        details = note_entries[0]["details"]
        self.assertEqual(details["note_length"], len(note_body))
        self.assertNotIn("body", details)

    def test_runtime_status_reports_mode_and_alert_source(self) -> None:
        headers = self.auth_headers()

        response = self.client.get("/api/runtime/status", headers=headers)

        self.assertEqual(response.status_code, 200, response.text)
        payload = response.json()
        self.assertEqual(payload["mode"], "web")
        self.assertEqual(payload["database"], get_database_engine_label(settings.DATABASE_URL))
        self.assertIn(payload["alerts_source"], {"opensearch", "fallback"})
        self.assertIn(payload["runtime_health"], {"healthy", "fallback", "degraded", "misconfigured", "disabled"})
        self.assertIsInstance(payload["fallback_active"], bool)
        self.assertIn("primary_remediation_hint", payload)
        self.assertIn("ownership", payload)
        self.assertEqual(payload["ownership"]["bootstrap_config_owner"], "backend-environment")

    def test_admin_desktop_config_is_disabled_in_web_mode(self) -> None:
        headers = self.auth_headers()

        response = self.client.get("/api/admin/desktop-config", headers=headers)

        self.assertEqual(response.status_code, 200, response.text)
        payload = response.json()
        self.assertFalse(payload["desktop_enabled"])
        self.assertEqual(payload["seeded_admin_email"], "admin@minisoc.local")
