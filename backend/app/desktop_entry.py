from __future__ import annotations

import os

from alembic import command
from alembic.config import Config
import uvicorn

from app.core.database import SessionLocal
from app.core.runtime import get_backend_root
from app.main import app as fastapi_app
from app.services.seed_service import seed_defaults


def run_migrations() -> None:
    backend_root = get_backend_root()
    config = Config(str(backend_root / "alembic.ini"))
    config.set_main_option("script_location", str(backend_root / "alembic"))
    command.upgrade(config, "head")


def run_seed() -> None:
    db = SessionLocal()
    try:
        seed_defaults(db)
    finally:
        db.close()


def main() -> None:
    run_migrations()
    run_seed()

    host = os.getenv("MINISOC_BACKEND_HOST", "127.0.0.1")
    port = int(os.getenv("MINISOC_BACKEND_PORT", "8000"))

    uvicorn.run(fastapi_app, host=host, port=port, reload=False)


if __name__ == "__main__":
    main()
