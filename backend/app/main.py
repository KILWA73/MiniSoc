from fastapi import Depends, FastAPI
from fastapi import WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.runtime import get_database_engine_label, is_desktop_runtime
from app.core.events import event_manager
from app.models import AIConversation, Alert, AuditLog, AuthSession, Incident, IncidentNote, Role, User
from app.services import auth_service

limiter = Limiter(key_func=get_remote_address)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="MiniSOC Backend API",
    version="1.0.0"
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "minisoc-backend",
        "mode": "desktop" if is_desktop_runtime() else "web",
        "database": get_database_engine_label(settings.DATABASE_URL),
    }


WS_PROTOCOL = "minisoc.ws.v1"
WS_TICKET_PREFIX = "ticket."


def _extract_ws_ticket(websocket: WebSocket) -> str | None:
    raw_header = websocket.headers.get("sec-websocket-protocol", "")
    for protocol in (part.strip() for part in raw_header.split(",")):
        if protocol.startswith(WS_TICKET_PREFIX):
            return protocol.removeprefix(WS_TICKET_PREFIX)
    return None


@app.websocket("/api/ws/stream")
async def websocket_stream(websocket: WebSocket, db: Session = Depends(get_db)):
    ticket = _extract_ws_ticket(websocket)
    if not ticket:
        await websocket.close(code=1008)
        return

    user = auth_service.consume_ws_ticket(db, ticket=ticket)
    if user is None:
        await websocket.close(code=1008)
        return

    connected = False
    try:
        await event_manager.connect(websocket, subprotocol=WS_PROTOCOL)
        connected = True
        await websocket.send_json({"type": "connected", "user_id": user.id})
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        pass
    finally:
        if connected:
            event_manager.disconnect(websocket)

# API Routers
from app.api.routes import admin, ai, alerts, auth, dashboard, incidents, runtime
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(runtime.router, prefix="/api/runtime", tags=["runtime"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["dashboard"])
app.include_router(admin.router, prefix="/api/admin", tags=["admin"])
app.include_router(alerts.router, prefix="/api/alerts", tags=["alerts"])
app.include_router(incidents.router, prefix="/api/incidents", tags=["incidents"])
app.include_router(ai.router, prefix="/api/ai", tags=["ai"])
