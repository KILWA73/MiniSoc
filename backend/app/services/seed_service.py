from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.runtime import is_desktop_runtime
from app.core.security import get_password_hash
from app.repositories import roles, users


ROLE_DESCRIPTIONS = {
    "admin": "Platform administrators with full access.",
    "analyst": "SOC analysts handling triage and incidents.",
    "viewer": "Read-only operational access.",
}


def seed_defaults(db: Session) -> None:
    role_ids: dict[str, int] = {}
    for role_name, description in ROLE_DESCRIPTIONS.items():
        role = roles.get_by_name(db, role_name)
        if role is None:
            from app.models.role import Role

            role = Role(name=role_name, description=description)
            db.add(role)
            db.flush()
        role_ids[role_name] = role.id

    admin = users.get_by_email(db, settings.DEMO_ADMIN_EMAIL)
    if admin is None:
        users.create_user(
            db,
            email=settings.DEMO_ADMIN_EMAIL,
            full_name=settings.DEMO_ADMIN_NAME,
            hashed_password=get_password_hash(settings.DEMO_ADMIN_PASSWORD),
            role_id=role_ids[settings.DEMO_ADMIN_ROLE],
            is_active=True,
        )
    elif is_desktop_runtime():
        # In desktop mode the Electron-owned config is the source of truth for the seeded operator.
        admin.full_name = settings.DEMO_ADMIN_NAME
        admin.role_id = role_ids[settings.DEMO_ADMIN_ROLE]
        admin.is_active = True
        admin.hashed_password = get_password_hash(settings.DEMO_ADMIN_PASSWORD)

    db.commit()
