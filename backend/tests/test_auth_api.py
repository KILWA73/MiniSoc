from test_support import APITestCase
from app.core.config import settings

from app.services import auth_service
from app.repositories import auth_sessions


class AuthApiTests(APITestCase):
    def test_login_and_me_flow_returns_authenticated_user(self) -> None:
        login_payload = self.login()
        self.assertEqual(login_payload["token_type"], "bearer")
        self.assertEqual(login_payload["user"]["email"], "admin@minisoc.local")
        self.assertIn("expires_at", login_payload)
        self.assertIn("expires_in_seconds", login_payload)
        self.assertIn("session_jti", login_payload)
        self.assertGreater(login_payload["expires_in_seconds"], 0)

        response = self.client.get(
            "/api/auth/me",
            headers={"Authorization": f"Bearer {login_payload['access_token']}"},
        )

        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(response.json()["role"], "admin")

    def test_inactive_user_cannot_login(self) -> None:
        self.create_user(
            email="viewer@minisoc.local",
            full_name="Read Only Viewer",
            role_name="viewer",
            password="ViewerPass123!",
            is_active=False,
        )

        response = self.client.post(
            "/api/auth/login",
            data={"username": "viewer@minisoc.local", "password": "ViewerPass123!"},
        )

        self.assertEqual(response.status_code, 403, response.text)
        self.assertEqual(response.json()["detail"], "Account is inactive")

    def test_viewer_is_blocked_from_admin_routes(self) -> None:
        self.create_user(
            email="viewer2@minisoc.local",
            full_name="Second Viewer",
            role_name="viewer",
            password="ViewerPass456!",
        )

        response = self.client.get(
            "/api/admin/users",
            headers=self.auth_headers(email="viewer2@minisoc.local", password="ViewerPass456!"),
        )

        self.assertEqual(response.status_code, 403, response.text)
        self.assertEqual(response.json()["detail"], "Operation not permitted")

    def test_login_attempts_are_audited(self) -> None:
        success = self.client.post(
            "/api/auth/login",
            data={"username": settings.DEMO_ADMIN_EMAIL, "password": settings.DEMO_ADMIN_PASSWORD},
        )
        self.assertEqual(success.status_code, 200, success.text)

        failure = self.client.post(
            "/api/auth/login",
            data={"username": "admin@minisoc.local", "password": "wrong-password"},
        )
        self.assertEqual(failure.status_code, 401, failure.text)

        audit_response = self.client.get("/api/admin/audit-logs", headers=self.auth_headers())
        self.assertEqual(audit_response.status_code, 200, audit_response.text)
        actions = [item["action"] for item in audit_response.json()]
        self.assertIn("auth.login_succeeded", actions)
        self.assertIn("auth.login_failed", actions)

    def test_logout_revokes_current_session(self) -> None:
        login_payload = self.login()
        headers = {"Authorization": f"Bearer {login_payload['access_token']}"}

        logout_response = self.client.post("/api/auth/logout", headers=headers)
        self.assertEqual(logout_response.status_code, 200, logout_response.text)

        me_response = self.client.get("/api/auth/me", headers=headers)
        self.assertEqual(me_response.status_code, 401, me_response.text)

    def test_websocket_ticket_is_one_time_and_protocol_based(self) -> None:
        headers = self.auth_headers()
        ticket_response = self.client.post("/api/auth/ws-ticket", headers=headers)
        self.assertEqual(ticket_response.status_code, 200, ticket_response.text)
        ticket = ticket_response.json()["ticket"]

        user = auth_service.consume_ws_ticket(self.db, ticket=ticket)
        self.assertIsNotNone(user)
        self.assertIsNone(auth_service.consume_ws_ticket(self.db, ticket=ticket))

    def test_websocket_ticket_response_includes_expiry_metadata(self) -> None:
        response = self.client.post("/api/auth/ws-ticket", headers=self.auth_headers())
        self.assertEqual(response.status_code, 200, response.text)
        payload = response.json()
        self.assertIn("ticket", payload)
        self.assertIn("expires_at", payload)
        self.assertIn("expires_in_seconds", payload)
        self.assertGreater(payload["expires_in_seconds"], 0)

    def test_websocket_rejects_missing_ticket(self) -> None:
        class DummyWebSocket:
            headers = {"sec-websocket-protocol": "minisoc.ws.v1"}

        from app.main import _extract_ws_ticket

        self.assertIsNone(_extract_ws_ticket(DummyWebSocket()))

    def test_logout_idempotently_succeeds_for_already_revoked_session(self) -> None:
        login_payload = self.login()
        headers = {"Authorization": f"Bearer {login_payload['access_token']}"}
        first = self.client.post("/api/auth/logout", headers=headers)
        self.assertEqual(first.status_code, 200, first.text)

        # emulate second revoke attempt at repository layer
        revoked = auth_sessions.revoke_by_jti(self.db, login_payload["session_jti"])
        self.assertIsNotNone(revoked)
