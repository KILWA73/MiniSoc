from app.services import auth_service
from test_support import APITestCase


class AuthServiceLifecycleTests(APITestCase):
    def test_validate_access_session_false_for_missing_jti(self) -> None:
        self.assertFalse(auth_service.validate_access_session(self.db, jti=None))

    def test_issue_and_consume_ws_ticket_is_one_time(self) -> None:
        login_payload = self.login()
        ticket_payload = auth_service.issue_ws_ticket(self.db, user_id=login_payload["user"]["id"])
        self.assertIn("ticket", ticket_payload)
        self.assertIn("expires_in_seconds", ticket_payload)
        self.assertGreater(ticket_payload["expires_in_seconds"], 0)

        first = auth_service.consume_ws_ticket(self.db, ticket=ticket_payload["ticket"])
        self.assertIsNotNone(first)
        second = auth_service.consume_ws_ticket(self.db, ticket=ticket_payload["ticket"])
        self.assertIsNone(second)
