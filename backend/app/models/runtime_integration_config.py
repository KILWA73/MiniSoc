from sqlalchemy import Boolean, Column, DateTime, ForeignKey, JSON, String, Text
from sqlalchemy.sql import func

from app.core.database import Base


class RuntimeIntegrationConfig(Base):
    __tablename__ = "runtime_integration_configs"

    id = Column(String(length=64), primary_key=True, index=True)
    enabled = Column(Boolean, nullable=False, server_default="1")
    config = Column(JSON, nullable=False, default=dict)
    secrets_encrypted = Column(Text, nullable=True)
    status = Column(String(length=32), nullable=False, server_default="unknown")
    status_reason = Column(String(length=512), nullable=True)
    last_checked_at = Column(DateTime(timezone=True), nullable=True)
    last_success_at = Column(DateTime(timezone=True), nullable=True)
    updated_by = Column(String, ForeignKey("users.id"), nullable=True)
    updated_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now())
