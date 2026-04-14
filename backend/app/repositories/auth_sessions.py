from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.auth_session import AuthSession


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _as_aware(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value


def create_session(
    db: Session,
    *,
    jti: str,
    user_id: str,
    expires_at: datetime,
    kind: str = "access",
) -> AuthSession:
    session = AuthSession(
        jti=jti,
        user_id=user_id,
        expires_at=expires_at,
        kind=kind,
    )
    db.add(session)
    db.flush()
    return session


def get_by_jti(db: Session, jti: str) -> AuthSession | None:
    return db.query(AuthSession).filter(AuthSession.jti == jti).first()


def is_active(session: AuthSession | None, *, kind: str | None = None) -> bool:
    if session is None:
        return False
    if kind is not None and session.kind != kind:
        return False
    if session.revoked_at is not None:
        return False
    return _as_aware(session.expires_at) > _now()


def revoke_session(session: AuthSession) -> AuthSession:
    if session.revoked_at is None:
        session.revoked_at = _now()
    return session


def revoke_by_jti(db: Session, jti: str) -> AuthSession | None:
    session = get_by_jti(db, jti)
    if session is None:
        return None
    return revoke_session(session)
