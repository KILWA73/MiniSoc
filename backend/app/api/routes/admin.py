from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps.roles import require_role
from app.api.routes.auth import read_current_user
from app.core.database import get_db
from app.schemas.admin import AdminModuleResponse, AdminUserCreate, AdminUserResponse, AdminUserUpdate, AuditLogResponse
from app.schemas.runtime import (
    DesktopConfigResponse,
    DesktopConfigUpdate,
    IntegrationConfigSummary,
    IntegrationConfigUpdate,
    IntegrationTestResult,
    IntegrationToggleRequest,
)
from app.services import admin_service, integration_control_service

router = APIRouter()


@router.get("/modules", response_model=list[AdminModuleResponse], dependencies=[Depends(require_role(["admin"]))])
def get_admin_modules(db: Session = Depends(get_db)):
    return admin_service.list_modules(db)


@router.get("/users", response_model=list[AdminUserResponse], dependencies=[Depends(require_role(["admin"]))])
def get_users(db: Session = Depends(get_db)):
    return admin_service.list_users(db)


@router.post("/users", response_model=AdminUserResponse, dependencies=[Depends(require_role(["admin"]))])
def create_user(
    payload: AdminUserCreate,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    return admin_service.create_user(
        db,
        email=payload.email,
        full_name=payload.full_name,
        role_name=payload.role,
        password=payload.password,
        actor_id=current_user["id"],
    )


@router.patch("/users/{user_id}", response_model=AdminUserResponse, dependencies=[Depends(require_role(["admin"]))])
def update_user(
    user_id: str,
    payload: AdminUserUpdate,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    return admin_service.update_user(
        db,
        user_id=user_id,
        full_name=payload.full_name,
        role_name=payload.role,
        is_active=payload.is_active,
        password=payload.password,
        actor_id=current_user["id"],
    )


@router.get("/audit-logs", response_model=list[AuditLogResponse], dependencies=[Depends(require_role(["admin"]))])
def get_audit_logs(db: Session = Depends(get_db)):
    return admin_service.list_audit_logs(db)


@router.get("/desktop-config", response_model=DesktopConfigResponse, dependencies=[Depends(require_role(["admin"]))])
def get_desktop_config():
    return admin_service.get_desktop_config()


@router.put("/desktop-config", response_model=DesktopConfigResponse, dependencies=[Depends(require_role(["admin"]))])
def update_desktop_config(payload: DesktopConfigUpdate):
    return admin_service.update_desktop_config(payload=payload.model_dump())


@router.get("/integrations", response_model=list[IntegrationConfigSummary], dependencies=[Depends(require_role(["admin"]))])
def get_integrations(db: Session = Depends(get_db)):
    return integration_control_service.list_integrations(db)


@router.get("/integrations/{integration_id}", response_model=IntegrationConfigSummary, dependencies=[Depends(require_role(["admin"]))])
def get_integration(integration_id: str, db: Session = Depends(get_db)):
    return integration_control_service.get_integration(db, integration_id)


@router.put("/integrations/{integration_id}", response_model=IntegrationConfigSummary, dependencies=[Depends(require_role(["admin"]))])
def update_integration(
    integration_id: str,
    payload: IntegrationConfigUpdate,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    return integration_control_service.update_integration(
        db,
        integration_id=integration_id,
        config=payload.config,
        secrets=payload.secrets,
        enabled=payload.enabled,
        actor_id=current_user["id"],
    )


@router.post("/integrations/{integration_id}/test", response_model=IntegrationTestResult, dependencies=[Depends(require_role(["admin"]))])
def test_integration(
    integration_id: str,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    return integration_control_service.test_integration(db, integration_id=integration_id, actor_id=current_user["id"])


@router.post("/integrations/{integration_id}/toggle", response_model=IntegrationConfigSummary, dependencies=[Depends(require_role(["admin"]))])
def toggle_integration(
    integration_id: str,
    payload: IntegrationToggleRequest,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    return integration_control_service.set_integration_enabled(
        db,
        integration_id=integration_id,
        enabled=payload.enabled,
        actor_id=current_user["id"],
    )
