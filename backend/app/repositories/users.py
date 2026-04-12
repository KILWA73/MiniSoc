import uuid

from sqlalchemy.orm import Session
from sqlalchemy import select

from app.models.user import User


def get_by_email(db: Session, email: str) -> User | None:
    return db.query(User).filter(User.email == email).first()


def get_by_id(db: Session, user_id: str) -> User | None:
    return db.query(User).filter(User.id == user_id).first()


def get_by_ids(db: Session, user_ids: set[str]) -> dict[str, User]:
    if not user_ids:
        return {}
    result = db.execute(select(User).where(User.id.in_(user_ids)))
    return {user.id: user for user in result.scalars()}


def list_users(db: Session) -> list[User]:
    return db.query(User).order_by(User.created_at.desc()).all()


def create_user(
    db: Session,
    *,
    email: str,
    full_name: str,
    hashed_password: str,
    role_id: int,
    is_active: bool = True,
) -> User:
    user = User(
        id=str(uuid.uuid4()),
        email=email,
        full_name=full_name,
        hashed_password=hashed_password,
        role_id=role_id,
        is_active=is_active,
    )
    db.add(user)
    db.flush()
    db.refresh(user)
    return user
