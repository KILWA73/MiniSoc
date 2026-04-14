from datetime import datetime, timedelta, timezone

from app.repositories import auth_sessions
from test_support import APITestCase


class AuthSessionsRepositoryTests(APITestCase):
    def test_is_active_requires_kind_match_and_not_revoked(self) -> None:
        expires_at = datetime.now(timezone.utc) + timedelta(minutes=5)
        session = auth_sessions.create_session(
            self.db,
            jti="session-kind-check",
            user_id=self.login()["user"]["id"],
            expires_at=expires_at,
            kind="access",
        )
        self.db.commit()

        fetched = auth_sessions.get_by_jti(self.db, "session-kind-check")
        self.assertTrue(auth_sessions.is_active(fetched, kind="access"))
        self.assertFalse(auth_sessions.is_active(fetched, kind="ws_ticket"))

        auth_sessions.revoke_session(fetched)
        self.db.commit()
        self.assertFalse(auth_sessions.is_active(fetched, kind="access"))

    def test_is_active_false_when_expired(self) -> None:
        expires_at = datetime.now(timezone.utc) - timedelta(seconds=1)
        session = auth_sessions.create_session(
            self.db,
            jti="session-expired-check",
            user_id=self.login()["user"]["id"],
            expires_at=expires_at,
            kind="access",
        )
        self.db.commit()

        fetched = auth_sessions.get_by_jti(self.db, "session-expired-check")
        self.assertFalse(auth_sessions.is_active(fetched, kind="access"))
