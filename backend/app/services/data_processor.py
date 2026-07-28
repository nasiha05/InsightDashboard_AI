from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd

from app.schemas.analytics import (
    ChartRecommendation,
    ColumnProfile,
    DatasetProfile,
    DatasetRecord,
    StatisticsResponse,
    SummaryStats,
)


def read_dataframe(path: Path) -> pd.DataFrame:
    if path.suffix.lower() == ".csv":
        return pd.read_csv(path, keep_default_na=False, na_values=[""])
    if path.suffix.lower() == ".xlsx":
        return pd.read_excel(path)
    raise ValueError("Only CSV and XLSX files are supported.")


def build_profile(dataset: DatasetRecord, path: Path) -> DatasetProfile:
    dataframe = read_dataframe(path)
    profiles = [_profile_column(dataframe, column) for column in dataframe.columns]

    return DatasetProfile(
        dataset=dataset,
        numeric_columns=[item.name for item in profiles if item.kind == "number"],
        text_columns=[item.name for item in profiles if item.kind == "text"],
        date_columns=[item.name for item in profiles if item.kind == "date"],
        boolean_columns=[item.name for item in profiles if item.kind == "boolean"],
        column_profiles=profiles,
        preview=_records(dataframe.head(12)),
    )


def summarize_dataset(path: Path) -> dict[str, int | float]:
    dataframe = read_dataframe(path)
    rows, columns = dataframe.shape
    missing_values = int(dataframe.isna().sum().sum())
    duplicate_rows = int(dataframe.duplicated().sum())
    total_cells = max(int(rows * columns), 1)
    missing_penalty = missing_values / total_cells
    duplicate_penalty = duplicate_rows / max(int(rows), 1)
    data_quality_score = max(0.0, round((1 - missing_penalty - duplicate_penalty) * 100, 1))

    return {
        "rows": int(rows),
        "columns": int(columns),
        "missing_values": missing_values,
        "duplicate_rows": duplicate_rows,
        "data_quality_score": data_quality_score,
    }


def build_statistics(dataset: DatasetRecord, path: Path) -> StatisticsResponse:
    dataframe = read_dataframe(path)
    profiles = [_profile_column(dataframe, column) for column in dataframe.columns]
    numeric_columns = [item.name for item in profiles if item.kind == "number"]
    text_columns = [item.name for item in profiles if item.kind == "text"]
    summary_statistics = [_summary_stats(dataframe, column) for column in numeric_columns]

    correlation_matrix: dict[str, dict[str, float]] = {}
    if len(numeric_columns) > 1:
        correlations = dataframe[numeric_columns].corr(numeric_only=True).replace({np.nan: 0.0})
        correlation_matrix = {
            column: {
                nested: round(float(value), 4)
                for nested, value in correlations[column].items()
            }
            for column in correlations.columns
        }

    top_categories = {
        column: _records(
            dataframe[column]
            .fillna("Missing")
            .astype(str)
            .value_counts()
            .head(10)
            .rename_axis("category")
            .reset_index(name="count")
        )
        for column in text_columns[:5]
    }

    distributions = {
        column: _histogram(dataframe[column], column)
        for column in numeric_columns[:5]
    }

    return StatisticsResponse(
        dataset=dataset,
        summary_statistics=summary_statistics,
        correlation_matrix=correlation_matrix,
        top_categories=top_categories,
        distributions=distributions,
    )


def build_charts(path: Path) -> list[ChartRecommendation]:
    dataframe = read_dataframe(path)
    profiles = [_profile_column(dataframe, column) for column in dataframe.columns]
    numeric = [item.name for item in profiles if item.kind == "number"]
    text = [item.name for item in profiles if item.kind == "text"]
    dates = [item.name for item in profiles if item.kind == "date"]
    charts: list[ChartRecommendation] = []

    if dates and numeric:
        date_column, metric = dates[0], numeric[0]
        temp = dataframe[[date_column, metric]].dropna().copy()
        temp[date_column] = pd.to_datetime(temp[date_column], errors="coerce")
        temp = temp.dropna().sort_values(date_column)
        grouped = temp.groupby(temp[date_column].dt.strftime("%Y-%m-%d"))[metric].sum().reset_index()
        grouped.columns = ["name", "value"]
        charts.append(
            ChartRecommendation(
                id="date-numeric-line",
                title=f"{metric} over time",
                chart_type="line",
                x_axis=date_column,
                y_axis=metric,
                reason="A date column and numeric metric support trend analysis.",
                data=_records(grouped.head(60)),
            )
        )

    if text and numeric:
        category, metric = text[0], numeric[0]
        grouped = (
            dataframe.groupby(dataframe[category].fillna("Missing").astype(str))[metric]
            .sum()
            .sort_values(ascending=False)
            .head(12)
            .reset_index()
        )
        grouped.columns = ["name", "value"]
        charts.append(
            ChartRecommendation(
                id="category-numeric-bar",
                title=f"{metric} by {category}",
                chart_type="bar",
                x_axis=category,
                y_axis=metric,
                reason="A category and numeric metric support ranked comparison.",
                data=_records(grouped),
            )
        )
        charts.append(
            ChartRecommendation(
                id="top-categories-horizontal",
                title=f"Top {category} values",
                chart_type="horizontal_bar",
                x_axis=category,
                y_axis="count",
                reason="Top categories reveal concentration and outliers.",
                data=_records(
                    dataframe[category]
                    .fillna("Missing")
                    .astype(str)
                    .value_counts()
                    .head(10)
                    .rename_axis("name")
                    .reset_index(name="value")
                ),
            )
        )

    if text:
        category = text[0]
        charts.append(
            ChartRecommendation(
                id="category-distribution-pie",
                title=f"{category} distribution",
                chart_type="pie",
                x_axis=category,
                y_axis="count",
                reason="Category counts support a distribution view.",
                data=_records(
                    dataframe[category]
                    .fillna("Missing")
                    .astype(str)
                    .value_counts()
                    .head(8)
                    .rename_axis("name")
                    .reset_index(name="value")
                ),
            )
        )

    if numeric:
        metric = numeric[0]
        charts.append(
            ChartRecommendation(
                id="numeric-histogram",
                title=f"{metric} distribution",
                chart_type="histogram",
                x_axis=metric,
                y_axis="frequency",
                reason="Numeric fields support histogram distribution analysis.",
                data=_histogram(dataframe[metric], metric),
            )
        )

    if len(numeric) >= 2:
        x_axis, y_axis = numeric[0], numeric[1]
        charts.append(
            ChartRecommendation(
                id="numeric-scatter",
                title=f"{y_axis} vs {x_axis}",
                chart_type="scatter",
                x_axis=x_axis,
                y_axis=y_axis,
                reason="Two numeric fields support relationship analysis.",
                data=_records(dataframe[[x_axis, y_axis]].dropna().head(250)),
            )
        )
        charts.append(
            ChartRecommendation(
                id="correlation-heatmap",
                title="Correlation heatmap",
                chart_type="heatmap",
                x_axis=None,
                y_axis=None,
                reason="Multiple numeric columns support correlation analysis.",
                data=_correlation_points(dataframe[numeric].corr(numeric_only=True)),
            )
        )

    return charts


def _profile_column(dataframe: pd.DataFrame, column: str) -> ColumnProfile:
    series = dataframe[column]
    first_valid = series.dropna().iloc[0] if not series.dropna().empty else None

    return ColumnProfile(
        name=column,
        dtype=str(series.dtype),
        kind=_infer_kind(series),
        null_count=int(series.isna().sum()),
        unique_count=int(series.nunique(dropna=True)),
        sample=None if first_valid is None else str(first_valid),
    )


def _infer_kind(series: pd.Series) -> str:
    if pd.api.types.is_bool_dtype(series):
        return "boolean"
    if pd.api.types.is_numeric_dtype(series):
        return "number"
    parsed_dates = pd.to_datetime(series, errors="coerce")
    if parsed_dates.notna().mean() >= 0.8:
        return "date"
    return "text"


def _summary_stats(dataframe: pd.DataFrame, column: str) -> SummaryStats:
    series = pd.to_numeric(dataframe[column], errors="coerce")
    modes = dataframe[column].mode(dropna=True)

    return SummaryStats(
        column=column,
        mean=_nullable_float(series.mean()),
        median=_nullable_float(series.median()),
        mode=None if modes.empty else str(modes.iloc[0]),
        minimum=_nullable_float(series.min()),
        maximum=_nullable_float(series.max()),
        variance=_nullable_float(series.var()),
        standard_deviation=_nullable_float(series.std()),
        missing_values=int(dataframe[column].isna().sum()),
        unique_values=int(dataframe[column].nunique(dropna=True)),
    )


def _histogram(series: pd.Series, column: str) -> list[dict[str, Any]]:
    numeric = pd.to_numeric(series, errors="coerce").dropna()
    if numeric.empty:
        return []
    counts, edges = np.histogram(numeric, bins=min(10, max(3, int(np.sqrt(len(numeric))))))
    return [
        {
            "name": f"{round(float(edges[index]), 2)} - {round(float(edges[index + 1]), 2)}",
            "value": int(count),
            "column": column,
        }
        for index, count in enumerate(counts)
    ]


def _correlation_points(correlation: pd.DataFrame) -> list[dict[str, Any]]:
    return [
        {"x": row, "y": column, "value": round(float(correlation.loc[row, column]), 4)}
        for row in correlation.index
        for column in correlation.columns
    ]


def _nullable_float(value: float) -> float | None:
    return None if pd.isna(value) else round(float(value), 4)


def _records(dataframe: pd.DataFrame) -> list[dict[str, Any]]:
    return dataframe.replace({np.nan: None}).to_dict(orient="records")
