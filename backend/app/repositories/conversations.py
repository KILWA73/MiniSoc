from sqlalchemy.orm import Session

from app.models.ai_conversation import AIConversation


def create_conversation(
    db: Session,
    *,
    user_id: str,
    context_type: str,
    context_id: str,
    model: str,
    prompt: str,
    response: str,
) -> AIConversation:
    conversation = AIConversation(
        user_id=user_id,
        context_type=context_type,
        context_id=context_id,
        model=model,
        prompt=prompt,
        response=response,
    )
    db.add(conversation)
    db.flush()
    db.refresh(conversation)
    return conversation
