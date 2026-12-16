from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import assistant, risk

app = FastAPI(title="AI Guardian Engine", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

app.include_router(risk.router)
app.include_router(assistant.router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "ai-guardian-engine"}
