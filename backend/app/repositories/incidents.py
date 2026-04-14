import uuid
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.incident import Incident
from app.models.incident_note import IncidentNote


def _next_incident_id() -> str:
    return f"INC-{uuid.uuid4().hex[:8].upper()}"


def list_incidents(db: Session) -> list[Incident]:
    return db.query(Incident).order_by(Incident.created_at.desc()).all()


def get_by_id(db: Session, incident_id: str) -> Incident | None:
    return db.query(Incident).filter(Incident.id == incident_id).first()


def list_notes(db: Session, incident_id: str) -> list[IncidentNote]:
    return (
        db.query(IncidentNote)
        .filter(IncidentNote.incident_id == incident_id)
        .order_by(IncidentNote.created_at.asc())
        .all()
    )


def list_notes_for_incidents(db: Session, incident_ids: list[str]) -> dict[str, list[IncidentNote]]:
    if not incident_ids:
        return {}
    notes = (
        db.query(IncidentNote)
        .filter(IncidentNote.incident_id.in_(incident_ids))
        .order_by(IncidentNote.created_at.asc())
        .all()
    )
    grouped: dict[str, list[IncidentNote]] = {incident_id: [] for incident_id in incident_ids}
    for note in notes:
        grouped.setdefault(note.incident_id, []).append(note)
    return grouped


def create_incident(
    db: Session,
    *,
    title: str,
    severity: str,
    description: str | None,
    assignee_id: str | None,
    source_alert_id: str | None,
) -> Incident:
    incident = Incident(
        id=_next_incident_id(),
        title=title,
        severity=severity,
        description=description,
        assignee_id=assignee_id,
        source_alert_id=source_alert_id,
        status="open",
    )
    db.add(incident)
    db.flush()
    db.refresh(incident)
    return incident


def add_note(db: Session, *, incident_id: str, author_id: str, body: str) -> IncidentNote:
    note = IncidentNote(incident_id=incident_id, author_id=author_id, body=body)
    db.add(note)
    db.flush()
    db.refresh(note)
    return note


def close_incident(incident: Incident) -> Incident:
    incident.status = "closed"
    incident.closed_at = datetime.now(timezone.utc)
    return incident
