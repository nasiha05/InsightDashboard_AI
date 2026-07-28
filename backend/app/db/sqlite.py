import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterator

from app.core.config import settings
from app.schemas.analytics import DatasetRecord


@contextmanager
def connection() -> Iterator[sqlite3.Connection]:
    conn = sqlite3.connect(settings.database_path)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def initialize_database() -> None:
    settings.upload_dir.mkdir(parents=True, exist_ok=True)
    settings.database_path.parent.mkdir(parents=True, exist_ok=True)
    with connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS datasets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                filename TEXT NOT NULL,
                stored_path TEXT NOT NULL,
                rows INTEGER NOT NULL,
                columns INTEGER NOT NULL,
                size_bytes INTEGER NOT NULL,
                missing_values INTEGER NOT NULL,
                duplicate_rows INTEGER NOT NULL,
                data_quality_score REAL NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )


def create_dataset(
    *,
    filename: str,
    stored_path: Path,
    rows: int,
    columns: int,
    size_bytes: int,
    missing_values: int,
    duplicate_rows: int,
    data_quality_score: float,
) -> DatasetRecord:
    created_at = datetime.now(timezone.utc).isoformat()
    with connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO datasets (
                filename, stored_path, rows, columns, size_bytes,
                missing_values, duplicate_rows, data_quality_score, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                filename,
                str(stored_path),
                rows,
                columns,
                size_bytes,
                missing_values,
                duplicate_rows,
                data_quality_score,
                created_at,
            ),
        )
        dataset_id = int(cursor.lastrowid)

    return DatasetRecord(
        id=dataset_id,
        filename=filename,
        rows=rows,
        columns=columns,
        size_bytes=size_bytes,
        missing_values=missing_values,
        duplicate_rows=duplicate_rows,
        data_quality_score=data_quality_score,
        created_at=created_at,
    )


def list_datasets() -> list[DatasetRecord]:
    with connection() as conn:
        rows = conn.execute(
            """
            SELECT id, filename, rows, columns, size_bytes, missing_values,
                   duplicate_rows, data_quality_score, created_at
            FROM datasets
            ORDER BY id DESC
            """
        ).fetchall()

    return [DatasetRecord(**dict(row)) for row in rows]


def get_dataset(dataset_id: int | None = None) -> DatasetRecord | None:
    where_clause = "WHERE id = ?" if dataset_id is not None else ""
    parameters = (dataset_id,) if dataset_id is not None else ()
    with connection() as conn:
        row = conn.execute(
            f"""
            SELECT id, filename, rows, columns, size_bytes, missing_values,
                   duplicate_rows, data_quality_score, created_at
            FROM datasets
            {where_clause}
            ORDER BY id DESC
            LIMIT 1
            """,
            parameters,
        ).fetchone()

    return DatasetRecord(**dict(row)) if row else None


def get_dataset_path(dataset_id: int | None = None) -> Path | None:
    where_clause = "WHERE id = ?" if dataset_id is not None else ""
    parameters = (dataset_id,) if dataset_id is not None else ()
    with connection() as conn:
        row = conn.execute(
            f"SELECT stored_path FROM datasets {where_clause} ORDER BY id DESC LIMIT 1",
            parameters,
        ).fetchone()

    return Path(row["stored_path"]) if row else None
