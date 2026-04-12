from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.routes.auth import read_current_user
from app.core.database import get_db
from app.schemas.dashboard import DashboardSummary, TimelinePoint, TopSourcePoint
from app.services import dashboard_service

router = APIRouter()


@router.get("/summary", response_model=DashboardSummary, dependencies=[Depends(read_current_user)])
def get_summary(db: Session = Depends(get_db)):
    return dashboard_service.get_summary(db)


@router.get("/timeline", response_model=list[TimelinePoint], dependencies=[Depends(read_current_user)])
def get_timeline(db: Session = Depends(get_db)):
    return dashboard_service.get_timeline(db)


@router.get("/top-sources", response_model=list[TopSourcePoint], dependencies=[Depends(read_current_user)])
def get_top_sources(db: Session = Depends(get_db)):
    return dashboard_service.get_top_sources(db)
