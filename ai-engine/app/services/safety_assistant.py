from app.schemas.ai import AssistantChatRequest, AssistantChatResponse

EMERGENCY_BY_COUNTRY = {
    "IN": "112 (Women Helpline: 181)",
    "US": "911",
    "GB": "999",
    "CA": "911",
    "AU": "000",
    "DE": "112",
    "SG": "999",
    "AE": "999",
}

DISTRESS_KEYWORDS = (
    "follow",
    "following",
    "stalk",
    "danger",
    "help",
    "scared",
    "unsafe",
    "attack",
    "threat",
    "harass",
    "grab",
    "trapped",
    "emergency",
)


def generate_safety_reply(payload: AssistantChatRequest) -> AssistantChatResponse:
    text = payload.message.lower()
    helpline = EMERGENCY_BY_COUNTRY.get(payload.country_code.upper(), "112")
    distress = any(k in text for k in DISTRESS_KEYWORDS)

    if distress:
        return AssistantChatResponse(
            reply=(
                f"If you are in immediate danger, tap Emergency SOS or call {helpline} right now. "
                "Move toward a well-lit, populated area (a shop, pharmacy, or security desk), "
                "start Live Location sharing with a trusted contact, and stay on the line with someone you trust."
            ),
            suggest_sos=True,
            quick_actions=[f"Call {helpline.split(' ')[0]}", "Share Live Location", "Start Safe Journey"],
        )

    if "route" in text or "night" in text or "alone" in text or "commute" in text:
        return AssistantChatResponse(
            reply=(
                "For safer solo travel: (1) Start a Safe Journey timer with your ETA, "
                "(2) share your live location with 1–2 trusted contacts, "
                "(3) stick to well-lit main roads and keep your phone accessible. "
                "Remember: AI guidance never replaces emergency services."
            ),
            suggest_sos=False,
            quick_actions=["Start Safe Journey", "Check Risk Score", "Manage Contacts"],
        )

    return AssistantChatResponse(
        reply=(
            f"I can help you plan safer travel, review risk factors, or prepare quick safety steps. "
            f"For any urgent threat, always use the SOS button or dial {helpline} immediately."
        ),
        suggest_sos=False,
        quick_actions=["Check Risk Score", "Start Safe Journey", "View Emergency Numbers"],
    )
