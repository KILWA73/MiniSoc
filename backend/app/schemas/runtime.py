from datetime import datetime
from pydantic import BaseModel, Field, StringConstraints, field_validator
from typing import Annotated, Literal

from app.core.url_safety import UnsafeServiceURL, validate_url_for_service


RuntimeMode = Literal["desktop", "web"]
DatabaseEngine = Literal["sqlite", "postgresql", "other"]
AlertsSource = Literal["opensearch", "fallback"]
RuntimeServiceState = Literal["ok", "degraded", "configured", "disabled", "unknown", "healthy", "misconfigured", "error"]
IntegrationHealthState = Literal["healthy", "degraded", "misconfigured", "disabled"]
RuntimeHealthState = Literal["healthy", "fallback", "degraded", "misconfigured", "disabled"]
ConfigOwner = Literal["electron-secure-config", "backend-environment", "runtime-integration-db", "frontend-ui"]
IntegrationCategory = Literal["runtime", "integrations", "ai_providers", "threat_intel", "notifications"]
IntegrationActionability = Literal["ready", "requires_config", "attention", "disabled"]

HostValue = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=255)]
UrlValue = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=512)]


class RuntimeServiceStatusResponse(BaseModel):
    id: str
    name: str
    status: RuntimeServiceState
    configured: bool
    enabled: bool
    url: str | None = None
    message: str
    using_fallback: bool = False
    reason: str | None = None
    remediation_hint: str | None = None
    last_checked_at: datetime | None = None
    last_success_at: datetime | None = None


class RuntimeStatusResponse(BaseModel):
    mode: RuntimeMode
    database: DatabaseEngine
    config_source: str
    degraded: bool
    alerts_source: AlertsSource
    default_ai_model: str
    desktop: bool
    runtime_health: RuntimeHealthState
    fallback_active: bool
    fallback_reason: str | None = None
    primary_remediation_hint: str | None = None
    ownership: "ConfigOwnershipResponse"
    services: list[RuntimeServiceStatusResponse]


class DesktopConfigResponse(BaseModel):
    desktop_enabled: bool
    config_path: str | None = None
    backend_log_path: str | None = None
    seeded_admin_email: str
    demo_admin_password_configured: bool = True
    default_ai_model: str
    open_search_host: str
    open_search_port: int
    open_search_use_ssl: bool
    open_search_verify_certs: bool
    open_search_ssl_assert_hostname: bool
    open_search_ssl_show_warn: bool = True
    open_search_timeout_seconds: float
    wazuh_manager_url: str
    wazuh_api_username: str = ""
    wazuh_api_password_configured: bool = False
    wazuh_api_verify_ssl: bool = True
    wazuh_api_timeout_seconds: float = 5.0
    ollama_base_url: str
    groq_api_key_configured: bool
    gemini_api_key_configured: bool
    restart_required: bool = True
    setup_completed: bool = True
    secrets_protected: bool = False
    insecure_storage_allowed: bool = False
    mode: RuntimeMode
    ownership: "ConfigOwnershipResponse"


class DesktopConfigUpdate(BaseModel):
    default_ai_model: str = Field(min_length=2, max_length=40)
    open_search_host: HostValue
    open_search_port: int = Field(ge=1, le=65535)
    open_search_use_ssl: bool
    open_search_verify_certs: bool
    open_search_ssl_assert_hostname: bool
    open_search_ssl_show_warn: bool = True
    open_search_timeout_seconds: float = Field(ge=0.5, le=30)
    wazuh_manager_url: UrlValue
    wazuh_api_username: str = Field(default="", max_length=255)
    wazuh_api_password: str | None = Field(default=None, max_length=512)
    wazuh_api_verify_ssl: bool = True
    wazuh_api_timeout_seconds: float = Field(default=5.0, ge=0.5, le=30)
    ollama_base_url: UrlValue
    groq_api_key: str | None = Field(default=None, max_length=512)
    gemini_api_key: str | None = Field(default=None, max_length=512)
    demo_admin_password: str | None = Field(default=None, max_length=72)
    setup_completed: bool = True

    @field_validator("default_ai_model")
    @classmethod
    def normalize_model(cls, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in {"groq", "gemini", "ollama"}:
            raise ValueError("Model must be one of: groq, gemini, ollama")
        return normalized

    @field_validator("wazuh_manager_url", "ollama_base_url")
    @classmethod
    def validate_url(cls, value: str) -> str:
        try:
            return validate_url_for_service(value, service_name="runtime configuration")
        except UnsafeServiceURL as exc:
            raise ValueError(str(exc)) from exc

    @field_validator("demo_admin_password")
    @classmethod
    def validate_demo_admin_password(cls, value: str | None) -> str | None:
        if value is None or value == "":
            return value
        if len(value.encode("utf-8")) < 12:
            raise ValueError("Desktop admin password must be at least 12 bytes")
        return value


class IntegrationConfigSummary(BaseModel):
    id: str
    name: str
    category: IntegrationCategory
    enabled: bool
    state: IntegrationHealthState
    reason: str | None = None
    last_checked_at: datetime | None = None
    last_success_at: datetime | None = None
    config: dict[str, object]
    secret_flags: dict[str, bool]
    mode: RuntimeMode
    config_owner: ConfigOwner
    secrets_owner: ConfigOwner
    remediation_hint: str | None = None
    actionability: IntegrationActionability
    supports_test_connection: bool = True


class ConfigOwnershipResponse(BaseModel):
    mode: RuntimeMode
    bootstrap_config_owner: ConfigOwner
    runtime_integration_owner: ConfigOwner
    secrets_owner: ConfigOwner
    ui_preferences_owner: ConfigOwner


class IntegrationConfigUpdate(BaseModel):
    enabled: bool | None = None
    config: dict[str, object] = Field(default_factory=dict)
    secrets: dict[str, str] = Field(default_factory=dict)


class IntegrationTestResult(BaseModel):
    id: str
    state: IntegrationHealthState
    reason: str
    checked_at: datetime
    remediation_hint: str | None = None


class IntegrationToggleRequest(BaseModel):
    enabled: bool
