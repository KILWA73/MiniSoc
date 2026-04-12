import unittest

from pydantic import ValidationError

from app.core.config import Settings


class ValidationTests(unittest.TestCase):
    def test_settings_reject_placeholder_secrets(self) -> None:
        with self.assertRaises(ValidationError):
            Settings(
                _env_file=None,
                SECRET_KEY="replace-with-a-long-random-secret",
                DEMO_ADMIN_PASSWORD="replace-with-a-local-demo-password",
            )
