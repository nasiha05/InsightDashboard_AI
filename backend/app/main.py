from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router
from app.core.config import settings
from app.db.sqlite import initialize_database

app = FastAPI(
    title="InsightBoard AI API",
    description="Business intelligence API for dataset uploads, analytics, charts, and AI insights.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    initialize_database()


@app.get("/health", tags=["system"])
def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "InsightBoard AI API"}


app.include_router(router)
app.include_router(router, prefix="/api")
