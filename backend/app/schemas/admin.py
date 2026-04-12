from datetime import datetime
import re
from typing import Annotated

from pydantic import BaseModel, StringConstraints, field_validator

from app.schemas.common import UserRole

EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
EmailValue = Annotated[str, StringConstraints(strip_whitespace=True, min_length=5, max_length=254)]
FullNameValue = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]
PasswordValue = Annotated[str, StringConstraints(min_length=12, max_length=72)]


class AdminModuleResponse(BaseModel):
    id: str
    name: str
    description: str
    url: str
    status: str
    enabled: bool


class AdminUserCreate(BaseModel):
    email: EmailValue
    full_name: FullNameValue
    role: UserRole
    password: PasswordValue

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        if not EMAIL_PATTERN.match(value):
            raise ValueError("Enter a valid email address")
        return value.lower()


class AdminUserUpdate(BaseModel):
    full_name: FullNameValue | None = None
    role: UserRole | None = None
    is_active: bool | None = None
    password: PasswordValue | None = None


class AdminUserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: UserRole
    is_active: bool
    created_at: datetime


class AuditLogResponse(BaseModel):
    id: int
    user_id: str | None = None
    action: str
    entity_type: str
    entity_id: str | None = None
    details: dict | None = None
    created_at: datetime
