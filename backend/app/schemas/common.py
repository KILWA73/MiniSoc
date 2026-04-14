from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict


Severity = Literal["critical", "high", "medium", "low"]
AlertStatus = Literal["new", "acknowledged", "investigating", "resolved"]
IncidentStatus = Literal["open", "in_progress", "closed"]
UserRole = Literal["admin", "analyst", "viewer"]
AIContextType = Literal["alert", "incident", "general"]
AIModel = Literal["groq", "gemini", "ollama"]


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class UserSummary(ORMModel):
    id: str
    email: str
    full_name: str
    role: UserRole
    is_active: bool
    created_at: datetime
