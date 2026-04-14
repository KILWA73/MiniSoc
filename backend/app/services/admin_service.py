from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import get_password_hash
from app.models.role import Role
from app.models.user import User
from app.repositories import audit_logs, roles, users
from app.services import audit_service
from app.services import desktop_config_service
from app.services import runtime_service


def _hash_password_or_422(password: str) -> str:
    try:
        return get_password_hash(password)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc


def list_modules(db: Session) -> list[dict]:
    return [
        {
            "id": service["id"],
            "name": service["name"],
            "description": service["message"],
            "url": service["url"] or "not configured",
            "status": service["status"],
            "enabled": service["enabled"],
        }
        for service in runtime_service.get_runtime_status(db)["services"]
    ]


def list_users(db: Session):
    return [
        {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role.name,
            "is_active": user.is_active,
            "created_at": user.created_at,
        }
        for user in users.list_users(db)
    ]


def create_user(db: Session, *, email: str, full_name: str, role_name: str, password: str, actor_id: str):
    if users.get_by_email(db, email):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="User already exists")
    role = roles.get_by_name(db, role_name)
    if role is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Role not found")
    user = users.create_user(
        db,
        email=email,
        full_name=full_name,
        hashed_password=_hash_password_or_422(password),
        role_id=role.id,
        is_active=True,
    )
    audit_service.write_audit_log(
        db,
        user_id=actor_id,
        action="admin.user_created",
        entity_type="user",
        entity_id=user.id,
        details={"email": email, "role": role_name},
    )
    db.commit()
    db.refresh(user)
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role.name,
        "is_active": user.is_active,
        "created_at": user.created_at,
    }


def _active_admin_count(db: Session) -> int:
    return (
        db.query(User)
        .join(Role, User.role_id == Role.id)
        .filter(User.is_active.is_(True), Role.name == "admin")
        .count()
    )


def _protect_admin_lockout(
    db: Session,
    *,
    user,
    actor_id: str,
    requested_role_name: str | None,
    requested_is_active: bool | None,
) -> None:
    current_role = user.role.name if user.role else "viewer"
    next_role = requested_role_name or current_role
    next_is_active = user.is_active if requested_is_active is None else requested_is_active

    would_remove_admin = current_role == "admin" and (next_role != "admin" or not next_is_active)
    if user.id == actor_id and (next_role != "admin" or not next_is_active):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Admins cannot deactivate or demote their own account.",
        )

    if would_remove_admin and _active_admin_count(db) <= 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one active admin account must remain.",
        )


def update_user(
    db: Session,
    *,
    user_id: str,
    full_name: str | None,
    role_name: str | None,
    is_active: bool | None,
    password: str | None,
    actor_id: str,
):
    user = users.get_by_id(db, user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    _protect_admin_lockout(
        db,
        user=user,
        actor_id=actor_id,
        requested_role_name=role_name,
        requested_is_active=is_active,
    )
    if full_name is not None:
        user.full_name = full_name
    if role_name is not None:
        role = roles.get_by_name(db, role_name)
        if role is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Role not found")
        user.role_id = role.id
    if is_active is not None:
        user.is_active = is_active
    if password:
        user.hashed_password = _hash_password_or_422(password)
    if _active_admin_count(db) <= 0:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one active admin account must remain.",
        )
    audit_service.write_audit_log(
        db,
        user_id=actor_id,
        action="admin.user_updated",
        entity_type="user",
        entity_id=user_id,
        details={"is_active": user.is_active},
    )
    db.commit()
    db.refresh(user)
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role.name,
        "is_active": user.is_active,
        "created_at": user.created_at,
    }


def list_audit_logs(db: Session):
    return audit_logs.list_logs(db)


def get_desktop_config() -> dict:
    return desktop_config_service.get_admin_view()


def update_desktop_config(*, payload: dict):
    return desktop_config_service.update_config(payload=payload)
