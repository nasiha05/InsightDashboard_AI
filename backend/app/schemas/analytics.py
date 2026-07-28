from typing import Any, Literal

from pydantic import BaseModel, Field

ColumnKind = Literal["number", "text", "date", "boolean"]
ChartType = Literal[
    "line",
    "bar",
    "horizontal_bar",
    "pie",
    "histogram",
    "scatter",
    "heatmap",
]


class DatasetRecord(BaseModel):
    id: int
    filename: str
    rows: int
    columns: int
    size_bytes: int
    missing_values: int
    duplicate_rows: int
    data_quality_score: float
    created_at: str


class ColumnProfile(BaseModel):
    name: str
    dtype: str
    kind: ColumnKind
    null_count: int
    unique_count: int
    sample: str | None


class SummaryStats(BaseModel):
    column: str
    mean: float | None
    median: float | None
    mode: str | None
    minimum: float | None
    maximum: float | None
    variance: float | None
    standard_deviation: float | None
    missing_values: int
    unique_values: int


class DatasetProfile(BaseModel):
    dataset: DatasetRecord
    numeric_columns: list[str]
    text_columns: list[str]
    date_columns: list[str]
    boolean_columns: list[str]
    column_profiles: list[ColumnProfile]
    preview: list[dict[str, Any]]


class StatisticsResponse(BaseModel):
    dataset: DatasetRecord
    summary_statistics: list[SummaryStats]
    correlation_matrix: dict[str, dict[str, float]]
    top_categories: dict[str, list[dict[str, Any]]]
    distributions: dict[str, list[dict[str, Any]]]


class ChartRecommendation(BaseModel):
    id: str
    title: str
    chart_type: ChartType
    x_axis: str | None
    y_axis: str | None
    reason: str
    data: list[dict[str, Any]]


class InsightsResponse(BaseModel):
    executive_summary: str
    top_findings: list[str]
    key_trends: list[str]
    anomalies: list[str]
    business_risks: list[str]
    growth_opportunities: list[str]
    recommendations: list[str]
    important_kpis: dict[str, str]


class AIQuestion(BaseModel):
    question: str = Field(min_length=3, max_length=500)


class AIAnswer(BaseModel):
    answer: str
