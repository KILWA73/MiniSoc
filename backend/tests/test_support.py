import unittest
import asyncio
from typing import Any

import httpx
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.models  # noqa: F401
from app.core.config import settings
from app.core.database import Base, get_db
from app.core.security import get_password_hash
from app.main import app, limiter
from app.repositories import roles, users
from app.services.alert_service import invalidate_sync_cache
from app.services.seed_service import seed_defaults


class SyncASGIClient:
    def __init__(self, app_instance) -> None:
        self._client = httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app_instance),
            base_url="http://testserver",
        )

    def get(self, *args, **kwargs):
        return asyncio.run(self._client.get(*args, **kwargs))

    def post(self, *args, **kwargs):
        return asyncio.run(self._client.post(*args, **kwargs))

    def patch(self, *args, **kwargs):
        return asyncio.run(self._client.patch(*args, **kwargs))

    def put(self, *args, **kwargs):
        return asyncio.run(self._client.put(*args, **kwargs))

    def close(self) -> None:
        asyncio.run(self._client.aclose())


class APITestCase(unittest.TestCase):
    def setUp(self) -> None:
        self.engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        self.SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=self.engine)
        Base.metadata.create_all(bind=self.engine)
        self.db = self.SessionLocal()
        seed_defaults(self.db)
        limiter.reset()
        invalidate_sync_cache()

        def override_get_db():
            try:
                yield self.db
            finally:
                pass

        app.dependency_overrides[get_db] = override_get_db
        self.client = SyncASGIClient(app)

    def tearDown(self) -> None:
        self.client.close()
        app.dependency_overrides.clear()
        limiter.reset()
        invalidate_sync_cache()
        self.db.close()
        self.engine.dispose()

    def login(self, *, email: str | None = None, password: str | None = None) -> dict[str, Any]:
        response = self.client.post(
            "/api/auth/login",
            data={
                "username": email or settings.DEMO_ADMIN_EMAIL,
                "password": password or settings.DEMO_ADMIN_PASSWORD,
            },
        )
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()

    def auth_headers(self, *, email: str | None = None, password: str | None = None) -> dict[str, str]:
        login_payload = self.login(email=email, password=password)
        return {"Authorization": f"Bearer {login_payload['access_token']}"}

    def create_user(
        self,
        *,
        email: str,
        full_name: str,
        role_name: str = "viewer",
        password: str = "P@ssw0rd123!",
        is_active: bool = True,
    ):
        role = roles.get_by_name(self.db, role_name)
        assert role is not None
        user = users.create_user(
            self.db,
            email=email,
            full_name=full_name,
            hashed_password=get_password_hash(password),
            role_id=role.id,
            is_active=is_active,
        )
        self.db.commit()
        self.db.refresh(user)
        return user

    @staticmethod
    def sample_alerts() -> list[dict[str, Any]]:
        return [
            {
                "id": "ALT-9000",
                "severity": "critical",
                "rule": "SSH brute force against privileged endpoint",
                "srcIp": "185.220.101.45",
                "dstIp": "10.0.1.12",
                "host": "dc-01",
                "timestamp": "2026-04-09T10:00:00+00:00",
                "status": "new",
                "logType": "wazuh",
                "mitre": [{"id": "T1110", "name": "Brute Force", "tactic": "Credential Access"}],
            },
            {
                "id": "ALT-9001",
                "severity": "medium",
                "rule": "Port scan detected",
                "srcIp": "92.118.160.5",
                "dstIp": "10.0.1.0/24",
                "host": "edge-01",
                "timestamp": "2026-04-09T11:00:00+00:00",
                "status": "new",
                "logType": "suricata",
                "mitre": [{"id": "T1046", "name": "Network Service Discovery", "tactic": "Discovery"}],
            },
        ]
