from pydantic import BaseModel

from app.schemas.common import AlertStatus, Severity


class AlertResponse(BaseModel):
    id: str
    severity: Severity
    rule: str
    srcIp: str | None = None
    dstIp: str | None = None
    host: str | None = None
    timestamp: str
    status: AlertStatus
    logType: str | None = None
    assigneeId: str | None = None
    incidentId: str | None = None
    mitre: list[dict[str, str]] = []


class AlertStatusUpdate(BaseModel):
    status: AlertStatus


class AlertAssignRequest(BaseModel):
    assignee_id: str
