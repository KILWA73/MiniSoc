from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.main import limiter
from app.repositories import users
from app.services import auth_service

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


def get_current_auth_context(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
        )
    except JWTError as exc:
        raise credentials_exception from exc

    subject = payload.get("sub")
    if not subject:
        raise credentials_exception
    if not auth_service.validate_access_session(db, jti=payload.get("jti")):
        raise credentials_exception

    user = users.get_by_id(db, subject)
    if user is None or not user.is_active:
        raise credentials_exception
    user_payload = {
        "id": user.id,
        "email": user.email,
        "name": user.full_name,
        "role": user.role.name if user.role else "viewer",
    }
    return {"user": user_payload, "token_payload": payload}


def read_current_user(context: dict = Depends(get_current_auth_context)):
    return context["user"]


@router.post("/login")
@limiter.limit(settings.LOGIN_RATE_LIMIT)
def login_access_token(
    request: Request,
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    user = auth_service.authenticate_user(
        db,
        email=form_data.username,
        password=form_data.password,
    )
    return auth_service.build_login_response(db, user)


@router.get("/me")
def read_users_me(current_user: dict[str, str] = Depends(read_current_user)):
    return current_user


@router.post("/logout")
def logout(
    context: dict = Depends(get_current_auth_context),
    db: Session = Depends(get_db),
):
    return auth_service.logout_current_session(
        db,
        user_id=context["user"]["id"],
        jti=context["token_payload"]["jti"],
    )


@router.post("/ws-ticket")
def create_ws_ticket(
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    return auth_service.issue_ws_ticket(db, user_id=current_user["id"])
