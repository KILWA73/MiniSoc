from __future__ import annotations

import os
import sys
from pathlib import Path


def is_frozen_runtime() -> bool:
    return bool(getattr(sys, "frozen", False))


def is_desktop_runtime() -> bool:
    return os.getenv("MINISOC_DESKTOP") == "1"


def get_backend_root() -> Path:
    if is_frozen_runtime():
        base_path = getattr(sys, "_MEIPASS", None)
        if base_path:
            return Path(base_path)
        return Path(sys.executable).resolve().parent

    return Path(__file__).resolve().parents[2]


def get_desktop_config_path() -> Path | None:
    raw_path = os.getenv("MINISOC_DESKTOP_CONFIG_PATH", "").strip()
    if not raw_path:
        return None
    return Path(raw_path)


def get_backend_log_path() -> Path | None:
    raw_path = os.getenv("MINISOC_BACKEND_LOG_PATH", "").strip()
    if not raw_path:
        return None
    return Path(raw_path)


def get_database_engine_label(database_url: str) -> str:
    normalized = database_url.lower()
    if normalized.startswith("sqlite"):
        return "sqlite"
    if normalized.startswith("postgresql") or normalized.startswith("postgres"):
        return "postgresql"
    return "other"
