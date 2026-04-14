import os
import sqlite3
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


class MigrationSmokeTests(unittest.TestCase):
    def test_alembic_upgrade_head_creates_core_tables(self) -> None:
        backend_dir = Path(__file__).resolve().parents[1]
        with tempfile.TemporaryDirectory(prefix="minisoc-migration-test-") as tmpdir:
            db_path = Path(tmpdir) / "migration-test.db"
            db_url = f"sqlite:///{db_path.as_posix()}"
            env = os.environ.copy()
            env["DATABASE_URL"] = db_url
            env["ENVIRONMENT"] = env.get("ENVIRONMENT", "test")
            env["SECRET_KEY"] = env.get("SECRET_KEY", "test-secret-key-at-least-32-characters-long")
            env["DEMO_ADMIN_PASSWORD"] = env.get("DEMO_ADMIN_PASSWORD", "Test_Admin_Pass_123!")

            subprocess.run(
                [sys.executable, "-m", "alembic", "upgrade", "head"],
                cwd=str(backend_dir),
                env=env,
                check=True,
                capture_output=True,
                text=True,
            )

            self.assertTrue(db_path.exists(), "Migration smoke DB was not created.")
            conn = sqlite3.connect(db_path)
            try:
                tables = {
                    row[0]
                    for row in conn.execute(
                        "SELECT name FROM sqlite_master WHERE type='table'"
                    ).fetchall()
                }
            finally:
                conn.close()

            for required in {
                "users",
                "roles",
                "auth_sessions",
                "runtime_integration_configs",
                "alembic_version",
            }:
                self.assertIn(required, tables)
