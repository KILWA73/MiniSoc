from sqlalchemy.orm import Session

from app.models.runtime_integration_config import RuntimeIntegrationConfig


def get_by_id(db: Session, integration_id: str) -> RuntimeIntegrationConfig | None:
    return db.query(RuntimeIntegrationConfig).filter(RuntimeIntegrationConfig.id == integration_id).first()


def list_all(db: Session) -> list[RuntimeIntegrationConfig]:
    return db.query(RuntimeIntegrationConfig).all()
