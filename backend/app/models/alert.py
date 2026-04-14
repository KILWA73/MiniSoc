from sqlalchemy import Column, DateTime, ForeignKey, String, Text
from sqlalchemy.sql import func
from app.core.database import Base

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(String, primary_key=True, index=True)
    rule = Column(String, nullable=False)
    severity = Column(String, nullable=False)
    src_ip = Column(String, nullable=True)
    dst_ip = Column(String, nullable=True)
    host = Column(String, nullable=True)
    log_type = Column(String, nullable=True)
    status = Column(String, default="new", nullable=False)
    assignee_id = Column(String, ForeignKey("users.id"), nullable=True)
    incident_id = Column(String, ForeignKey("incidents.id"), nullable=True)
    mitre_tags = Column(Text, nullable=True)
    timestamp = Column(DateTime(timezone=True), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
