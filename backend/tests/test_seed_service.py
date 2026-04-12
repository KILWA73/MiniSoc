from unittest.mock import patch

from app.core.config import settings
from app.services.auth_service import authenticate_user
from app.services.seed_service import seed_defaults
from test_support import APITestCase


class SeedServiceTests(APITestCase):
    def test_desktop_seed_updates_existing_admin_credentials(self) -> None:
        original_password = settings.DEMO_ADMIN_PASSWORD
        original_name = settings.DEMO_ADMIN_NAME
        try:
            settings.DEMO_ADMIN_PASSWORD = "DesktopResetPass123!"
            settings.DEMO_ADMIN_NAME = "Desktop Operator"

            with patch("app.services.seed_service.is_desktop_runtime", return_value=True):
                seed_defaults(self.db)

            refreshed_login = authenticate_user(
                self.db,
                email=settings.DEMO_ADMIN_EMAIL,
                password="DesktopResetPass123!",
            )

            self.assertEqual(refreshed_login.full_name, "Desktop Operator")
        finally:
            settings.DEMO_ADMIN_PASSWORD = original_password
            settings.DEMO_ADMIN_NAME = original_name
