from fastapi import APIRouter
from app.schemas.ai import AssistantChatRequest, AssistantChatResponse
from app.services.safety_assistant import generate_safety_reply

router = APIRouter(prefix="/assistant", tags=["assistant"])


@router.post("/chat", response_model=AssistantChatResponse)
def assistant_chat_endpoint(payload: AssistantChatRequest) -> AssistantChatResponse:
    return generate_safety_reply(payload)
