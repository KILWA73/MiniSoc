import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import create_access_token, verify_password
from app.repositories import auth_sessions, users
from app.services import audit_service


def _write_login_audit(
    db: Session,
    *,
    user_id: str | None,
    email: str,
    action: str,
    reason: str | None = None,
) -> None:
    details = {"email": email.lower()}
    if reason:
        details["reason"] = reason
    audit_service.write_audit_log(
        db,
        user_id=user_id,
        action=action,
        entity_type="auth_session",
        entity_id=user_id,
        details=details,
    )
    db.commit()


def authenticate_user(db: Session, *, email: str, password: str):
    user = users.get_by_email(db, email)
    if user is None:
        _write_login_audit(
            db,
            user_id=None,
            email=email,
            action="auth.login_failed",
            reason="invalid_credentials",
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not verify_password(password, user.hashed_password):
        _write_login_audit(
            db,
            user_id=user.id,
            email=email,
            action="auth.login_failed",
            reason="invalid_credentials",
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        _write_login_audit(
            db,
            user_id=user.id,
            email=email,
            action="auth.login_failed",
            reason="inactive",
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive",
        )
    _write_login_audit(
        db,
        user_id=user.id,
        email=email,
        action="auth.login_succeeded",
    )
    return user


def build_login_response(db: Session, user) -> dict:
    role_name = user.role.name if user.role else "viewer"
    token, jti, expires_at = create_access_token(subject=user.id, role=role_name)
    auth_sessions.create_session(
        db,
        jti=jti,
        user_id=user.id,
        expires_at=expires_at,
        kind="access",
    )
    db.commit()
    now = datetime.now(timezone.utc)
    expires_in_seconds = max(0, int((expires_at - now).total_seconds()))
    return {
        "access_token": token,
        "token_type": "bearer",  # nosec
        "session_jti": jti,
        "expires_at": expires_at.isoformat(),
        "expires_in_seconds": expires_in_seconds,
        "user": {
            "id": user.id,
            "email": user.email,
            "name": user.full_name,
            "role": role_name,
        },
    }


def validate_access_session(db: Session, *, jti: str | None) -> bool:
    if not jti or not isinstance(jti, str):
        return False
    return auth_sessions.is_active(auth_sessions.get_by_jti(db, jti), kind="access")


def logout_current_session(db: Session, *, user_id: str, jti: str) -> dict:
    auth_sessions.revoke_by_jti(db, jti)
    audit_service.write_audit_log(
        db,
        user_id=user_id,
        action="auth.logout",
        entity_type="auth_session",
        entity_id=jti,
        details={"revoked": True},
    )
    db.commit()
    return {"detail": "Logged out"}


def issue_ws_ticket(db: Session, *, user_id: str) -> dict:
    ticket = secrets.token_urlsafe(32)
    ticket_hash = hashlib.sha256(ticket.encode("utf-8")).hexdigest()[:16]
    expires_at = datetime.now(timezone.utc) + timedelta(seconds=30)
    auth_sessions.create_session(
        db,
        jti=ticket,
        user_id=user_id,
        expires_at=expires_at,
        kind="ws_ticket",
    )
    audit_service.write_audit_log(
        db,
        user_id=user_id,
        action="auth.ws_ticket_issued",
        entity_type="auth_session",
        entity_id=ticket_hash,
        details={"expires_in_seconds": 30},
    )
    db.commit()
    return {
        "ticket": ticket,
        "expires_at": expires_at.isoformat(),
        "expires_in_seconds": 30,
    }


def consume_ws_ticket(db: Session, *, ticket: str):
    session = auth_sessions.get_by_jti(db, ticket)
    if not auth_sessions.is_active(session, kind="ws_ticket"):
        return None
    user = users.get_by_id(db, session.user_id)
    if user is None or not user.is_active:
        auth_sessions.revoke_session(session)
        db.commit()
        return None
    auth_sessions.revoke_session(session)
    db.commit()
    return user
