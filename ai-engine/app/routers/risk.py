from fastapi import APIRouter
from app.schemas.ai import RiskAssessRequest, RiskAssessResponse
from app.services.risk_engine import assess_risk

router = APIRouter(prefix="/risk", tags=["risk"])


@router.post("/assess", response_model=RiskAssessResponse)
def assess_risk_endpoint(payload: RiskAssessRequest) -> RiskAssessResponse:
    return assess_risk(payload)
