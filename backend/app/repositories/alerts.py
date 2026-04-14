import json
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.alert import Alert


def _parse_timestamp(value: str | datetime | None) -> datetime:
    if isinstance(value, datetime):
        return value
    if not value:
        return datetime.now(timezone.utc)
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return datetime.strptime(value, "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc)


def list_all(db: Session) -> list[Alert]:
    return db.query(Alert).order_by(Alert.timestamp.desc()).all()


def get_by_id(db: Session, alert_id: str) -> Alert | None:
    return db.query(Alert).filter(Alert.id == alert_id).first()


def upsert_projection(db: Session, payload: dict) -> Alert:
    alert = get_by_id(db, payload["id"])
    mitre_json = json.dumps(payload.get("mitre") or [])
    if alert is None:
        alert = Alert(
            id=payload["id"],
            rule=payload["rule"],
            severity=payload["severity"],
            src_ip=payload.get("srcIp"),
            dst_ip=payload.get("dstIp"),
            host=payload.get("host"),
            log_type=payload.get("logType"),
            status=payload.get("status", "new"),
            assignee_id=payload.get("assigneeId"),
            incident_id=payload.get("incidentId"),
            mitre_tags=mitre_json,
            timestamp=_parse_timestamp(payload.get("timestamp")),
        )
        db.add(alert)
        db.flush()
        return alert

    alert.rule = payload["rule"]
    alert.severity = payload["severity"]
    alert.src_ip = payload.get("srcIp")
    alert.dst_ip = payload.get("dstIp")
    alert.host = payload.get("host")
    alert.log_type = payload.get("logType")
    alert.mitre_tags = mitre_json
    if payload.get("timestamp"):
        alert.timestamp = _parse_timestamp(payload["timestamp"])
    db.flush()
    return alert
