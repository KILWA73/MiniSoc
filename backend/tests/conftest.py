import os


os.environ.setdefault("ENVIRONMENT", "test")
os.environ.setdefault("DATABASE_URL", "sqlite://")
os.environ.setdefault("SECRET_KEY", "test-secret-key-at-least-32-characters-long")
os.environ.setdefault("DEMO_ADMIN_PASSWORD", "Test_Admin_Pass_123!")
os.environ.setdefault("LOGIN_RATE_LIMIT", "100/minute")
os.environ.setdefault("OPEN_SEARCH_HOST", "127.0.0.1")
os.environ.setdefault("OPEN_SEARCH_PORT", "9201")
os.environ.setdefault("OPEN_SEARCH_USE_SSL", "false")
os.environ.setdefault("OPEN_SEARCH_VERIFY_CERTS", "false")
os.environ.setdefault("OPEN_SEARCH_SSL_ASSERT_HOSTNAME", "false")
os.environ.setdefault("OPEN_SEARCH_SSL_SHOW_WARN", "false")
os.environ.setdefault("WAZUH_MANAGER_URL", "http://127.0.0.1:55000")
os.environ.setdefault("WAZUH_API_VERIFY_SSL", "true")
