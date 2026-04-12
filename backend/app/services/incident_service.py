from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.alert import Alert
from app.repositories import alerts as alert_repo
from app.repositories import incidents as incident_repo
from app.repositories import users as user_repo
from app.schemas.alert import AlertResponse
from app.schemas.incident import IncidentNoteResponse, IncidentResponse
from app.services import audit_service


def _serialize_alert(alert: Alert | None) -> AlertResponse | None:
    if alert is None:
        return None
    return AlertResponse(
        id=alert.id,
        severity=alert.severity,
        rule=alert.rule,
        srcIp=alert.src_ip,
        dstIp=alert.dst_ip,
        host=alert.host,
        timestamp=alert.timestamp.isoformat(),
        status=alert.status,
        logType=alert.log_type,
        assigneeId=alert.assignee_id,
        incidentId=alert.incident_id,
        mitre=[],
    )


def _serialize_notes_from_records(notes: list, users_by_id: dict[str, object]) -> list[IncidentNoteResponse]:
    serialized_notes: list[IncidentNoteResponse] = []
    for note in notes:
        author = users_by_id.get(note.author_id)
        author_name = getattr(author, "full_name", note.author_id)
        serialized_notes.append(
            IncidentNoteResponse(
                id=note.id,
                incident_id=note.incident_id,
                author_id=note.author_id,
                author_name=author_name,
                body=note.body,
                created_at=note.created_at,
            )
        )
    return serialized_notes


def _build_incident_response(incident, *, linked_alert: Alert | None, assignee_name: str | None, notes: list[IncidentNoteResponse]) -> IncidentResponse:
    linked_alerts = []
    serialized_alert = _serialize_alert(linked_alert)
    if serialized_alert:
        linked_alerts.append(serialized_alert)
    return IncidentResponse(
        id=incident.id,
        title=incident.title,
        severity=incident.severity,
        status=incident.status,
        description=incident.description,
        assignee_id=incident.assignee_id,
        assignee_name=assignee_name,
        source_alert_id=incident.source_alert_id,
        created_at=incident.created_at,
        updated_at=incident.updated_at,
        closed_at=incident.closed_at,
        linked_alerts=linked_alerts,
        notes=notes,
    )


def _serialize_incident(db: Session, incident) -> IncidentResponse:
    linked_alert = alert_repo.get_by_id(db, incident.source_alert_id) if incident.source_alert_id else None
    notes = incident_repo.list_notes(db, incident.id)
    note_author_ids = {note.author_id for note in notes}
    users_by_id = user_repo.get_by_ids(db, note_author_ids | ({incident.assignee_id} if incident.assignee_id else set()))
    assignee_name = None
    if incident.assignee_id:
        assignee = users_by_id.get(incident.assignee_id)
        assignee_name = getattr(assignee, "full_name", incident.assignee_id)
    serialized_notes = _serialize_notes_from_records(notes, users_by_id)
    return _build_incident_response(
        incident,
        linked_alert=linked_alert,
        assignee_name=assignee_name,
        notes=serialized_notes,
    )


def list_incidents(db: Session) -> list[IncidentResponse]:
    incidents = incident_repo.list_incidents(db)
    if not incidents:
        return []

    incident_ids = [incident.id for incident in incidents]
    source_alert_ids = {incident.source_alert_id for incident in incidents if incident.source_alert_id}
    assignee_ids = {incident.assignee_id for incident in incidents if incident.assignee_id}

    alerts_by_id = {alert.id: alert for alert in db.query(Alert).filter(Alert.id.in_(source_alert_ids)).all()} if source_alert_ids else {}
    notes_by_incident = incident_repo.list_notes_for_incidents(db, incident_ids)
    note_author_ids = {note.author_id for notes in notes_by_incident.values() for note in notes}
    users_by_id = user_repo.get_by_ids(db, assignee_ids | note_author_ids)

    responses: list[IncidentResponse] = []
    for incident in incidents:
        notes = notes_by_incident.get(incident.id, [])
        assignee_name = None
        if incident.assignee_id:
            assignee = users_by_id.get(incident.assignee_id)
            assignee_name = getattr(assignee, "full_name", incident.assignee_id)
        responses.append(
            _build_incident_response(
                incident,
                linked_alert=alerts_by_id.get(incident.source_alert_id) if incident.source_alert_id else None,
                assignee_name=assignee_name,
                notes=_serialize_notes_from_records(notes, users_by_id),
            )
        )
    return responses


def _normalize_assignee_id(assignee_id: str | None) -> str | None:
    normalized = assignee_id.strip() if assignee_id else None
    return normalized or None


def _validate_assignee_exists(db: Session, assignee_id: str | None) -> str | None:
    normalized_assignee = _normalize_assignee_id(assignee_id)
    if normalized_assignee and user_repo.get_by_id(db, normalized_assignee) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assignee not found")
    return normalized_assignee


def _validate_source_alert_exists(db: Session, source_alert_id: str | None) -> str | None:
    normalized_source_alert = source_alert_id.strip() if source_alert_id else None
    if normalized_source_alert and alert_repo.get_by_id(db, normalized_source_alert) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Source alert not found")
    return normalized_source_alert or None


def get_incident(db: Session, incident_id: str) -> IncidentResponse:
    incident = incident_repo.get_by_id(db, incident_id)
    if incident is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found")
    return _serialize_incident(db, incident)


def create_incident(
    db: Session,
    *,
    title: str,
    severity: str,
    description: str | None,
    assignee_id: str | None,
    source_alert_id: str | None,
    actor_id: str,
):
    resolved_assignee_id = _validate_assignee_exists(db, assignee_id)
    resolved_source_alert_id = _validate_source_alert_exists(db, source_alert_id)
    incident = incident_repo.create_incident(
        db,
        title=title,
        severity=severity,
        description=description,
        assignee_id=resolved_assignee_id,
        source_alert_id=resolved_source_alert_id,
    )
    audit_service.write_audit_log(
        db,
        user_id=actor_id,
        action="incident.created",
        entity_type="incident",
        entity_id=incident.id,
        details={"source_alert_id": resolved_source_alert_id},
    )
    db.commit()
    db.refresh(incident)
    return _serialize_incident(db, incident)


def create_incident_from_alert(db: Session, *, alert: Alert, actor_id: str):
    incident = incident_repo.create_incident(
        db,
        title=f"Incident from {alert.id}",
        severity=alert.severity,
        description=alert.rule,
        assignee_id=alert.assignee_id,
        source_alert_id=alert.id,
    )
    audit_service.write_audit_log(
        db,
        user_id=actor_id,
        action="incident.created_from_alert",
        entity_type="incident",
        entity_id=incident.id,
        details={"alert_id": alert.id},
    )
    return incident


def update_incident(
    db: Session,
    *,
    incident_id: str,
    title: str | None,
    severity: str | None,
    description: str | None,
    status_value: str | None,
    assignee_id: str | None,
    actor_id: str,
):
    incident = incident_repo.get_by_id(db, incident_id)
    if incident is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found")
    if title is not None:
        incident.title = title
    if severity is not None:
        incident.severity = severity
    if description is not None:
        incident.description = description
    if status_value is not None:
        incident.status = status_value
    if assignee_id is not None:
        incident.assignee_id = _validate_assignee_exists(db, assignee_id)
    audit_service.write_audit_log(
        db,
        user_id=actor_id,
        action="incident.updated",
        entity_type="incident",
        entity_id=incident_id,
        details={"status": incident.status, "assignee_id": incident.assignee_id},
    )
    db.commit()
    db.refresh(incident)
    return _serialize_incident(db, incident)


def add_note(db: Session, *, incident_id: str, author_id: str, body: str):
    incident = incident_repo.get_by_id(db, incident_id)
    if incident is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found")
    incident_repo.add_note(db, incident_id=incident_id, author_id=author_id, body=body)
    audit_service.write_audit_log(
        db,
        user_id=author_id,
        action="incident.note_added",
        entity_type="incident",
        entity_id=incident_id,
        details={"note_length": len(body), "stored_body": False},
    )
    db.commit()
    return _serialize_incident(db, incident)


def close_incident(db: Session, *, incident_id: str, actor_id: str):
    incident = incident_repo.get_by_id(db, incident_id)
    if incident is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found")
    incident_repo.close_incident(incident)
    audit_service.write_audit_log(
        db,
        user_id=actor_id,
        action="incident.closed",
        entity_type="incident",
        entity_id=incident_id,
    )
    db.commit()
    db.refresh(incident)
    return _serialize_incident(db, incident)
