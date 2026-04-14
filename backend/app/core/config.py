import os

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


INSECURE_SECRET_VALUES = {
    "replace-with-a-long-random-secret",
    "replace-with-a-local-demo-password",
    "3a5197e23d0b528928c6983c4f93cf319efab102ca1f3eaebdac7f818547d2c9",
}


class Settings(BaseSettings):
    PROJECT_NAME: str = "MiniSOC"
    API_V1_STR: str = "/api"
    ENVIRONMENT: str = "development"
    DATABASE_URL: str = "postgresql+pg8000://minisoc:minisoc_local_dev_password@localhost:5432/minisoc"
    SECRET_KEY: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120
    LOGIN_RATE_LIMIT: str = "5/minute"
    FRONTEND_URL: str = "http://localhost:5173"
    FRONTEND_URLS: str = "http://localhost:5173,null"
    JWT_ALGORITHM: str = "HS256"
    DEFAULT_AI_MODEL: str = "groq"
    GROQ_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    DEMO_ADMIN_EMAIL: str = "admin@minisoc.local"
    DEMO_ADMIN_NAME: str = "System Admin"
    DEMO_ADMIN_ROLE: str = "admin"
    DEMO_ADMIN_PASSWORD: str
    OPEN_SEARCH_HOST: str = "localhost"
    OPEN_SEARCH_PORT: int = 9200
    OPEN_SEARCH_USE_SSL: bool = True
    OPEN_SEARCH_VERIFY_CERTS: bool = True
    OPEN_SEARCH_SSL_ASSERT_HOSTNAME: bool = True
    OPEN_SEARCH_SSL_SHOW_WARN: bool = True
    OPEN_SEARCH_TIMEOUT_SECONDS: float = 2.0
    WAZUH_MANAGER_URL: str = "http://localhost:55000"
    WAZUH_API_USERNAME: str = ""
    WAZUH_API_PASSWORD: str = ""
    WAZUH_API_VERIFY_SSL: bool = True
    WAZUH_API_TIMEOUT_SECONDS: float = 5.0

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @model_validator(mode="after")
    def validate_runtime_secrets(self):
        if self.SECRET_KEY in INSECURE_SECRET_VALUES:
            raise ValueError("SECRET_KEY must be replaced before startup")
        if len(self.SECRET_KEY) < 32:
            raise ValueError("SECRET_KEY must be at least 32 characters")
        if self.DEMO_ADMIN_PASSWORD in INSECURE_SECRET_VALUES:
            raise ValueError("DEMO_ADMIN_PASSWORD must be replaced before startup")
        password_length = len(self.DEMO_ADMIN_PASSWORD.encode("utf-8"))
        if password_length < 12:
            raise ValueError("DEMO_ADMIN_PASSWORD must be at least 12 characters")
        if password_length > 72:
            raise ValueError("DEMO_ADMIN_PASSWORD must be 72 bytes or fewer for bcrypt")
        return self

    @property
    def cors_origins(self) -> list[str]:
        origins = [self.FRONTEND_URL]
        origins.extend(
            origin.strip()
            for origin in self.FRONTEND_URLS.split(",")
            if origin.strip()
        )

        deduped: list[str] = []
        for origin in origins:
            if origin == "null" and self.is_production and not self.is_desktop_runtime:
                raise ValueError("FRONTEND_URLS cannot include 'null' in non-desktop production")
            if origin not in deduped:
                deduped.append(origin)
        return deduped

    @property
    def is_development(self) -> bool:
        return self.ENVIRONMENT.lower() in {"development", "dev", "local", "test"}

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT.lower() in {"production", "prod"}

    @property
    def is_desktop_runtime(self) -> bool:
        return os.getenv("MINISOC_DESKTOP") == "1"


settings = Settings()
