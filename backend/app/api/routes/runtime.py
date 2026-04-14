from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.routes.auth import read_current_user
from app.core.database import get_db
from app.schemas.runtime import RuntimeStatusResponse
from app.services import runtime_service

router = APIRouter()


@router.get("/status", response_model=RuntimeStatusResponse, dependencies=[Depends(read_current_user)])
def get_runtime_status(db: Session = Depends(get_db)):
    return runtime_service.get_runtime_status(db)
