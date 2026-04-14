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

    def test_settings_reject_retired_sample_jwt_secret(self) -> None:
        with self.assertRaises(ValidationError):
            Settings(
                _env_file=None,
                SECRET_KEY="3a5197e23d0b528928c6983c4f93cf319efab102ca1f3eaebdac7f818547d2c9",
                DEMO_ADMIN_PASSWORD="ValidTestPassword123!",
            )

    def test_wazuh_tls_verification_defaults_to_enabled(self) -> None:
        settings = Settings(
            _env_file=None,
            SECRET_KEY="test-secret-key-at-least-32-characters-long",
            DEMO_ADMIN_PASSWORD="ValidTestPassword123!",
        )

        self.assertTrue(settings.WAZUH_API_VERIFY_SSL)
