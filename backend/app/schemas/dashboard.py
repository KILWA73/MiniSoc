from pydantic import BaseModel


class DashboardSummary(BaseModel):
    total_alerts: int
    new_alerts: int
    critical_alerts: int
    open_incidents: int
    top_severity_breakdown: dict[str, int]


class TimelinePoint(BaseModel):
    day: str
    critical: int
    high: int
    medium: int
    low: int


class TopSourcePoint(BaseModel):
    src_ip: str
    count: int
