from fastapi import APIRouter, Depends

from app.api.routes.auth import read_current_user
from app.schemas.runtime import RuntimeStatusResponse
from app.services import runtime_service

router = APIRouter()


@router.get("/status", response_model=RuntimeStatusResponse, dependencies=[Depends(read_current_user)])
def get_runtime_status():
    return runtime_service.get_runtime_status()
