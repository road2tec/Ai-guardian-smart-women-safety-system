from typing import Literal
from pydantic import BaseModel, Field


class RiskAssessRequest(BaseModel):
    lat: float = Field(..., ge=-90, le=90)
    lng: float = Field(..., ge=-180, le=180)
    local_hour: int = Field(..., ge=0, le=23)
    is_solo: bool = True
    context: str | None = Field(default=None, max_length=300)


class RiskFactor(BaseModel):
    name: str
    impact: Literal["low", "moderate", "high"]
    description: str


class RiskAssessResponse(BaseModel):
    score: int = Field(..., ge=0, le=100)
    level: Literal["LOW", "MODERATE", "HIGH"]
    factors: list[RiskFactor]
    recommendations: list[str]
    uncertainty: str
    model_version: str


class ChatHistoryItem(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=1000)


class AssistantChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000)
    history: list[ChatHistoryItem] = Field(default_factory=list, max_length=20)
    country_code: str = Field(default="IN", min_length=2, max_length=5)


class AssistantChatResponse(BaseModel):
    reply: str
    suggest_sos: bool
    quick_actions: list[str]
