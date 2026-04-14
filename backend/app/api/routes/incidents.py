from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps.roles import require_role
from app.api.routes.auth import read_current_user
from app.core.database import get_db
from app.core.events import event_manager
from app.schemas.incident import IncidentCreate, IncidentNoteCreate, IncidentResponse, IncidentUpdate
from app.services import incident_service

router = APIRouter()


@router.get("/", response_model=list[IncidentResponse], dependencies=[Depends(read_current_user)])
def get_incidents(db: Session = Depends(get_db)):
    return incident_service.list_incidents(db)


@router.get("/{incident_id}", response_model=IncidentResponse, dependencies=[Depends(read_current_user)])
def get_incident(incident_id: str, db: Session = Depends(get_db)):
    return incident_service.get_incident(db, incident_id)


@router.post("/", response_model=IncidentResponse, dependencies=[Depends(require_role(["admin", "analyst"]))])
async def create_incident(
    payload: IncidentCreate,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    incident = incident_service.create_incident(
        db,
        title=payload.title,
        severity=payload.severity,
        description=payload.description,
        assignee_id=payload.assignee_id,
        source_alert_id=payload.source_alert_id,
        actor_id=current_user["id"],
    )
    await event_manager.broadcast({"type": "incident.created", "id": incident.id})
    return incident


@router.patch("/{incident_id}", response_model=IncidentResponse, dependencies=[Depends(require_role(["admin", "analyst"]))])
async def update_incident(
    incident_id: str,
    payload: IncidentUpdate,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    incident = incident_service.update_incident(
        db,
        incident_id=incident_id,
        title=payload.title,
        severity=payload.severity,
        description=payload.description,
        status_value=payload.status,
        assignee_id=payload.assignee_id,
        actor_id=current_user["id"],
    )
    await event_manager.broadcast({"type": "incident.updated", "id": incident_id})
    return incident


@router.post("/{incident_id}/notes", response_model=IncidentResponse, dependencies=[Depends(require_role(["admin", "analyst"]))])
async def add_note(
    incident_id: str,
    payload: IncidentNoteCreate,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    incident = incident_service.add_note(
        db,
        incident_id=incident_id,
        author_id=current_user["id"],
        body=payload.body,
    )
    await event_manager.broadcast({"type": "incident.updated", "id": incident_id})
    return incident


@router.post("/{incident_id}/close", response_model=IncidentResponse, dependencies=[Depends(require_role(["admin", "analyst"]))])
async def close_incident(
    incident_id: str,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    incident = incident_service.close_incident(
        db,
        incident_id=incident_id,
        actor_id=current_user["id"],
    )
    await event_manager.broadcast({"type": "incident.updated", "id": incident_id})
    return incident
