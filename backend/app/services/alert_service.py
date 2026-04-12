import json
from datetime import datetime, timedelta, timezone
from threading import Lock

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories import alerts as alert_repo
from app.repositories import users as user_repo
from app.schemas.alert import AlertResponse
from app.services import audit_service
from app.services.incident_service import create_incident_from_alert
from app.services.opensearch_service import opensearch_client

ALERT_SYNC_TTL = timedelta(seconds=5)
_sync_lock = Lock()
_last_sync_at: datetime | None = None


def _load_mitre(value: str | None) -> list[dict[str, str]]:
    if not value:
        return []
    try:
        return json.loads(value)
    except json.JSONDecodeError:
        return []


def _list_cached_alerts(db: Session) -> list:
    return alert_repo.list_all(db)


def _sync_cache_is_fresh() -> bool:
    return _last_sync_at is not None and datetime.now(timezone.utc) - _last_sync_at < ALERT_SYNC_TTL


def invalidate_sync_cache() -> None:
    global _last_sync_at
    with _sync_lock:
        _last_sync_at = None


def _build_response(alert) -> AlertResponse:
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
        mitre=_load_mitre(alert.mitre_tags),
    )


def sync_alerts(db: Session, *, force: bool = False) -> list:
    global _last_sync_at

    if not force and _sync_cache_is_fresh():
        return _list_cached_alerts(db)

    with _sync_lock:
        if not force and _sync_cache_is_fresh():
            return _list_cached_alerts(db)

        fetched_alerts = opensearch_client.fetch_alerts(size=150)
        projections = [alert_repo.upsert_projection(db, payload) for payload in fetched_alerts]
        db.commit()
        _last_sync_at = datetime.now(timezone.utc)
        existing_ids = {alert.id for alert in projections}
        persisted_only = [alert for alert in alert_repo.list_all(db) if alert.id not in existing_ids]
        merged = projections + persisted_only
        return sorted(merged, key=lambda item: item.timestamp, reverse=True)


def list_alerts(db: Session, *, status_filter: str | None = None, severity: str | None = None) -> list[AlertResponse]:
    alerts = sync_alerts(db)
    results = []
    for alert in alerts:
        if status_filter and status_filter != "all" and alert.status != status_filter:
            continue
        if severity and severity != "all" and alert.severity != severity:
            continue
        results.append(_build_response(alert))
    return results


def get_alert(db: Session, alert_id: str):
    sync_alerts(db)
    alert = alert_repo.get_by_id(db, alert_id)
    if alert is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Alert not found")
    return _build_response(alert)


def update_status(db: Session, *, alert_id: str, new_status: str, actor_id: str):
    sync_alerts(db)
    alert = alert_repo.get_by_id(db, alert_id)
    if alert is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Alert not found")
    alert.status = new_status
    audit_service.write_audit_log(
        db,
        user_id=actor_id,
        action="alert.status_updated",
        entity_type="alert",
        entity_id=alert_id,
        details={"status": new_status},
    )
    db.commit()
    db.refresh(alert)
    return _build_response(alert)


def assign_alert(db: Session, *, alert_id: str, assignee_id: str, actor_id: str):
    sync_alerts(db)
    alert = alert_repo.get_by_id(db, alert_id)
    if alert is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Alert not found")
    assignee = user_repo.get_by_id(db, assignee_id)
    if assignee is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assignee not found")
    alert.assignee_id = assignee.id
    if alert.status == "new":
        alert.status = "investigating"
    audit_service.write_audit_log(
        db,
        user_id=actor_id,
        action="alert.assigned",
        entity_type="alert",
        entity_id=alert_id,
        details={"assignee_id": assignee_id},
    )
    db.commit()
    db.refresh(alert)
    return _build_response(alert)


def convert_to_incident(db: Session, *, alert_id: str, actor_id: str):
    sync_alerts(db)
    alert = alert_repo.get_by_id(db, alert_id)
    if alert is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Alert not found")
    if alert.incident_id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Alert is already linked to an incident",
        )
    incident = create_incident_from_alert(db, alert=alert, actor_id=actor_id)
    alert.incident_id = incident.id
    alert.status = "investigating"
    db.commit()
    db.refresh(alert)
    return {"alert": _build_response(alert), "incident_id": incident.id}
