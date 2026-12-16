from app.schemas.ai import RiskAssessRequest, RiskAssessResponse, RiskFactor


def assess_risk(payload: RiskAssessRequest) -> RiskAssessResponse:
    score = 15
    factors: list[RiskFactor] = []
    recommendations: list[str] = []

    if payload.local_hour >= 22 or payload.local_hour < 5:
        score += 32
        factors.append(
            RiskFactor(
                name="Late night hours",
                impact="high",
                description=f"Transit at {payload.local_hour:02d}:00 typically has lower foot traffic and reduced visibility.",
            )
        )
        recommendations.append("Prefer well-lit main roads and stay on a Safe Journey timer.")
    elif payload.local_hour >= 19 or payload.local_hour < 7:
        score += 18
        factors.append(
            RiskFactor(
                name="Evening / early morning",
                impact="moderate",
                description=f"Travel at {payload.local_hour:02d}:00 warrants extra situational awareness.",
            )
        )
        recommendations.append("Keep your phone charged and trusted contacts informed.")
    else:
        factors.append(
            RiskFactor(
                name="Daylight hours",
                impact="low",
                description=f"Travel at {payload.local_hour:02d}:00 generally benefits from higher visibility.",
            )
        )

    if payload.is_solo:
        score += 20
        factors.append(
            RiskFactor(
                name="Travelling solo",
                impact="moderate",
                description="Travelling alone increases reliance on remote check-ins.",
            )
        )
        recommendations.append("Share consent-based live location with a primary trusted contact.")
    else:
        factors.append(
            RiskFactor(
                name="Accompanied travel",
                impact="low",
                description="Having a companion lowers solo-transit exposure.",
            )
        )

    if payload.context:
        lower = payload.context.lower()
        if any(word in lower for word in ("follow", "dark", "isolated", "deserted", "harass", "unsafe")):
            score += 25
            factors.append(
                RiskFactor(
                    name="Reported environment concern",
                    impact="high",
                    description="Your context notes an isolated or concerning situation.",
                )
            )
            recommendations.append("Move toward an open public place and keep Emergency SOS ready.")

    score = max(0, min(100, score))
    level = "HIGH" if score >= 65 else "MODERATE" if score >= 35 else "LOW"

    if not recommendations:
        recommendations.append("Stay aware of your surroundings and keep Emergency SOS one tap away.")

    return RiskAssessResponse(
        score=score,
        level=level,
        factors=factors,
        recommendations=recommendations,
        uncertainty="Rule-based baseline using time, solo status, and user context; real-time street data is not integrated.",
        model_version="rules-v1.0",
    )
