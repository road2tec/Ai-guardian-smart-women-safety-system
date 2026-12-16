from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health() -> None:
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok", "service": "ai-guardian-engine"}


def test_risk_assess_late_night_solo() -> None:
    res = client.post(
        "/risk/assess",
        json={
            "lat": 18.5204,
            "lng": 73.8567,
            "local_hour": 23,
            "is_solo": True,
            "context": "Walking through a dark street",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["score"] >= 65
    assert data["level"] == "HIGH"
    assert len(data["factors"]) >= 2
    assert len(data["recommendations"]) >= 1


def test_assistant_distress_suggests_sos() -> None:
    res = client.post(
        "/assistant/chat",
        json={
            "message": "Someone is following me right now",
            "history": [],
            "country_code": "IN",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["suggest_sos"] is True
    assert "112" in data["reply"]
