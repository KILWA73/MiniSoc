from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints

from app.schemas.alert import AlertResponse
from app.schemas.common import IncidentStatus, Severity


TitleValue = Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=160)]
DescriptionValue = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=4000)]
NoteBodyValue = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=4000)]


class IncidentCreate(BaseModel):
    title: TitleValue
    severity: Severity
    description: DescriptionValue | None = None
    assignee_id: str | None = Field(default=None, max_length=128)
    source_alert_id: str | None = Field(default=None, max_length=128)


class IncidentUpdate(BaseModel):
    title: TitleValue | None = None
    severity: Severity | None = None
    description: DescriptionValue | None = None
    status: IncidentStatus | None = None
    assignee_id: str | None = Field(default=None, max_length=128)


class IncidentNoteCreate(BaseModel):
    body: NoteBodyValue


class IncidentNoteResponse(BaseModel):
    id: int
    incident_id: str
    author_id: str
    author_name: str
    body: str
    created_at: datetime


class IncidentResponse(BaseModel):
    id: str
    title: str
    severity: Severity
    status: IncidentStatus
    description: str | None = None
    assignee_id: str | None = None
    assignee_name: str | None = None
    source_alert_id: str | None = None
    created_at: datetime
    updated_at: datetime | None = None
    closed_at: datetime | None = None
    linked_alerts: list[AlertResponse] = []
    notes: list[IncidentNoteResponse] = []
