from pathlib import Path

from pydantic import BaseModel


class Settings(BaseModel):
    database_path: Path = Path("storage/insightboard.db")
    upload_dir: Path = Path("storage/uploads")
    max_upload_bytes: int = 25 * 1024 * 1024
    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]


settings = Settings()
