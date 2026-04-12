from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps.roles import require_role
from app.api.routes.auth import read_current_user
from app.core.database import get_db
from app.schemas.ai import AIContextResponse, ChatRequest
from app.services.ai_service import ai_layer
from app.services import alert_service, incident_service

router = APIRouter()


@router.post("/chat", dependencies=[Depends(require_role(["admin", "analyst"]))])
def process_chat(
    request: ChatRequest,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    conversation = ai_layer.chat(
        db,
        user_id=current_user["id"],
        context_type=request.context_type,
        context_id=request.context_id or "general",
        model=request.model,
        prompt=request.prompt,
        system_prompt=request.system_prompt,
    )
    return {
        "response": conversation.response,
        "conversation_id": conversation.id,
        "model_used": request.model,
    }


@router.post("/analyze-alert", dependencies=[Depends(require_role(["admin", "analyst"]))])
def analyze_alert(
    request: ChatRequest,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    alert, conversation = ai_layer.analyze_alert(
        db,
        alert_id=request.context_id or "",
        user_id=current_user["id"],
        model=request.model,
        prompt=request.prompt,
        system_prompt=request.system_prompt,
    )
    return {"response": conversation.response, "context": alert, "conversation_id": conversation.id}


@router.post("/analyze-incident", dependencies=[Depends(require_role(["admin", "analyst"]))])
def analyze_incident(
    request: ChatRequest,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    incident, conversation = ai_layer.analyze_incident(
        db,
        incident_id=request.context_id or "",
        user_id=current_user["id"],
        model=request.model,
        prompt=request.prompt,
        system_prompt=request.system_prompt,
    )
    return {"response": conversation.response, "context": incident, "conversation_id": conversation.id}


@router.get(
    "/context/{context_type}/{context_id}",
    response_model=AIContextResponse,
    dependencies=[Depends(require_role(["admin", "analyst"]))],
)
def get_context(
    context_type: str,
    context_id: str,
    db: Session = Depends(get_db),
):
    if context_type == "alert":
        alert = alert_service.get_alert(db, context_id)
        return AIContextResponse(
            context_type="alert",
            context_id=context_id,
            context_title=f"Alert {alert.id}",
            context_summary=f"{alert.rule} on {alert.host} ({alert.srcIp} -> {alert.dstIp})",
            latest_events=[
                f"Severity: {alert.severity}",
                f"Status: {alert.status}",
                f"Source: {alert.logType or 'unknown'}",
            ],
        )
    incident = incident_service.get_incident(db, context_id)
    return AIContextResponse(
        context_type="incident",
        context_id=context_id,
        context_title=f"Incident {incident.id}",
        context_summary=f"{incident.title} ({incident.severity})",
        latest_events=[
            f"Status: {incident.status}",
            f"Assignee: {incident.assignee_name or 'unassigned'}",
            f"Notes: {len(incident.notes)}",
        ],
    )
