from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.deps.roles import require_role
from app.api.routes.auth import read_current_user
from app.core.database import get_db
from app.core.events import event_manager
from app.schemas.alert import AlertAssignRequest, AlertResponse, AlertStatusUpdate
from app.services import alert_service

router = APIRouter()


@router.get("/", response_model=list[AlertResponse], dependencies=[Depends(read_current_user)])
def get_alerts(
    status: Optional[str] = Query(None, description="Filter by generic status"),
    severity: Optional[str] = Query(None, description="Filter by generic severity"),
    db: Session = Depends(get_db),
):
    return alert_service.list_alerts(db, status_filter=status, severity=severity)


@router.get("/{alert_id}", response_model=AlertResponse, dependencies=[Depends(read_current_user)])
def get_alert(alert_id: str, db: Session = Depends(get_db)):
    return alert_service.get_alert(db, alert_id)


@router.patch(
    "/{alert_id}/status",
    response_model=AlertResponse,
    dependencies=[Depends(require_role(["admin", "analyst"]))],
)
async def update_alert_status(
    alert_id: str,
    payload: AlertStatusUpdate,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    alert = alert_service.update_status(
        db,
        alert_id=alert_id,
        new_status=payload.status,
        actor_id=current_user["id"],
    )
    await event_manager.broadcast({"type": "alert.updated", "id": alert_id})
    return alert


@router.patch(
    "/{alert_id}/assign",
    response_model=AlertResponse,
    dependencies=[Depends(require_role(["admin", "analyst"]))],
)
async def assign_alert(
    alert_id: str,
    payload: AlertAssignRequest,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    alert = alert_service.assign_alert(
        db,
        alert_id=alert_id,
        assignee_id=payload.assignee_id,
        actor_id=current_user["id"],
    )
    await event_manager.broadcast({"type": "alert.updated", "id": alert_id})
    return alert


@router.post(
    "/{alert_id}/convert-to-incident",
    dependencies=[Depends(require_role(["admin", "analyst"]))],
)
async def convert_alert_to_incident(
    alert_id: str,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    result = alert_service.convert_to_incident(db, alert_id=alert_id, actor_id=current_user["id"])
    await event_manager.broadcast({"type": "alert.updated", "id": alert_id})
    await event_manager.broadcast({"type": "incident.created", "id": result["incident_id"]})
    return result
