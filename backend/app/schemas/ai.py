from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, StringConstraints

from app.schemas.common import AIContextType, AIModel


PromptValue = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=8000)]
SystemPromptValue = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=4000)]


class ChatRequest(BaseModel):
    model: AIModel
    prompt: PromptValue
    context_type: AIContextType = "general"
    context_id: str | None = None
    system_prompt: SystemPromptValue | None = None


class AIConversationResponse(BaseModel):
    id: int
    user_id: str
    context_type: AIContextType
    context_id: str
    model: str
    prompt: str
    response: str
    created_at: datetime


class AIContextResponse(BaseModel):
    context_type: AIContextType
    context_id: str
    context_title: str
    context_summary: str
    latest_events: list[str]
