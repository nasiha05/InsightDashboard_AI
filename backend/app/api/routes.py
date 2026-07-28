from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, File, HTTPException, Query, UploadFile

from app.core.config import settings
from app.db.sqlite import create_dataset, get_dataset, get_dataset_path, list_datasets
from app.schemas.analytics import (
    AIAnswer,
    AIQuestion,
    ChartRecommendation,
    DatasetProfile,
    DatasetRecord,
    InsightsResponse,
    StatisticsResponse,
)
from app.services.ai_service import answer_question, generate_insights
from app.services.data_processor import (
    build_charts,
    build_profile,
    build_statistics,
    read_dataframe,
    summarize_dataset,
)

router = APIRouter()


@router.post("/upload", response_model=DatasetProfile, tags=["datasets"])
async def upload_dataset(file: UploadFile = File(...)) -> DatasetProfile:
    filename = file.filename or "untitled"
    suffix = Path(filename).suffix.lower()
    if suffix not in {".csv", ".xlsx"}:
        raise HTTPException(status_code=400, detail="Only CSV and XLSX files are supported.")

    content = await file.read()
    if len(content) > settings.max_upload_bytes:
        raise HTTPException(status_code=413, detail="File exceeds the 25MB upload limit.")

    stored_path = settings.upload_dir / f"{uuid4().hex}{suffix}"
    stored_path.write_bytes(content)

    try:
        read_dataframe(stored_path)
        summary = summarize_dataset(stored_path)
    except Exception as error:
        stored_path.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail=f"Unable to parse dataset: {error}") from error

    dataset = create_dataset(
        filename=filename,
        stored_path=stored_path,
        size_bytes=len(content),
        **summary,
    )
    return build_profile(dataset, stored_path)


@router.get("/dataset", response_model=DatasetProfile, tags=["datasets"])
def dataset(dataset_id: int | None = Query(default=None)) -> DatasetProfile:
    record, path = _active_dataset(dataset_id)
    return build_profile(record, path)


@router.get("/datasets", response_model=list[DatasetRecord], tags=["datasets"])
def datasets() -> list[DatasetRecord]:
    return list_datasets()


@router.get("/statistics", response_model=StatisticsResponse, tags=["analytics"])
def statistics(dataset_id: int | None = Query(default=None)) -> StatisticsResponse:
    record, path = _active_dataset(dataset_id)
    return build_statistics(record, path)


@router.get("/charts", response_model=list[ChartRecommendation], tags=["charts"])
def charts(dataset_id: int | None = Query(default=None)) -> list[ChartRecommendation]:
    _, path = _active_dataset(dataset_id)
    return build_charts(path)


@router.get("/insights", response_model=InsightsResponse, tags=["ai"])
def insights(dataset_id: int | None = Query(default=None)) -> InsightsResponse:
    record, path = _active_dataset(dataset_id)
    return generate_insights(build_statistics(record, path))


@router.get("/summary", response_model=InsightsResponse, tags=["ai"])
def summary(dataset_id: int | None = Query(default=None)) -> InsightsResponse:
    record, path = _active_dataset(dataset_id)
    return generate_insights(build_statistics(record, path))


@router.post("/ask", response_model=AIAnswer, tags=["ai"])
def ask(payload: AIQuestion, dataset_id: int | None = Query(default=None)) -> AIAnswer:
    record, path = _active_dataset(dataset_id)
    answer = answer_question(payload.question, build_statistics(record, path))
    return AIAnswer(answer=answer)


def _active_dataset(dataset_id: int | None) -> tuple[DatasetRecord, Path]:
    record = get_dataset(dataset_id)
    path = get_dataset_path(dataset_id)
    if record is None or path is None or not path.exists():
        raise HTTPException(status_code=404, detail="Upload a dataset to begin analysis.")
    return record, path
