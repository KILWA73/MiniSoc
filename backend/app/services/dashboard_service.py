from collections import Counter, defaultdict

from sqlalchemy.orm import Session

from app.services.alert_service import list_alerts
from app.services.incident_service import list_incidents


def get_summary(db: Session) -> dict:
    alerts = list_alerts(db)
    incidents = list_incidents(db)
    severity_breakdown = Counter(alert.severity for alert in alerts)
    return {
        "total_alerts": len(alerts),
        "new_alerts": len([alert for alert in alerts if alert.status == "new"]),
        "critical_alerts": len([alert for alert in alerts if alert.severity == "critical"]),
        "open_incidents": len([incident for incident in incidents if incident.status != "closed"]),
        "top_severity_breakdown": {
            "critical": severity_breakdown.get("critical", 0),
            "high": severity_breakdown.get("high", 0),
            "medium": severity_breakdown.get("medium", 0),
            "low": severity_breakdown.get("low", 0),
        },
    }


def get_timeline(db: Session) -> list[dict]:
    alerts = list_alerts(db)
    buckets: dict[str, Counter] = defaultdict(Counter)
    for alert in alerts:
        day = alert.timestamp[:10]
        buckets[day][alert.severity] += 1
    ordered_days = sorted(buckets.keys())[-7:]
    return [
        {
            "day": day,
            "critical": buckets[day].get("critical", 0),
            "high": buckets[day].get("high", 0),
            "medium": buckets[day].get("medium", 0),
            "low": buckets[day].get("low", 0),
        }
        for day in ordered_days
    ]


def get_top_sources(db: Session) -> list[dict]:
    alerts = list_alerts(db)
    source_counter = Counter(alert.srcIp or "unknown" for alert in alerts)
    return [{"src_ip": src_ip, "count": count} for src_ip, count in source_counter.most_common(5)]
