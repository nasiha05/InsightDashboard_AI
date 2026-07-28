from app.schemas.analytics import InsightsResponse, StatisticsResponse


def generate_insights(statistics: StatisticsResponse) -> InsightsResponse:
    dataset = statistics.dataset
    numeric_stats = statistics.summary_statistics
    best_metric = numeric_stats[0] if numeric_stats else None
    quality = dataset.data_quality_score

    top_findings = [
        f"The dataset contains {dataset.rows:,} rows and {dataset.columns:,} columns.",
        f"Data quality score is {quality:.1f}/100 with {dataset.missing_values:,} missing values and {dataset.duplicate_rows:,} duplicate rows.",
    ]
    if best_metric:
        top_findings.append(
            f"{best_metric.column} ranges from {best_metric.minimum} to {best_metric.maximum}, with a median of {best_metric.median}."
        )

    category_findings = []
    for column, values in statistics.top_categories.items():
        if values:
            first = values[0]
            category_findings.append(
                f"{column} is led by {first['category']} with {first['count']} records."
            )

    anomalies = []
    for item in numeric_stats:
        if item.mean is None or item.standard_deviation in (None, 0):
            continue
        if item.maximum and item.maximum > item.mean + 3 * item.standard_deviation:
            anomalies.append(
                f"{item.column} has a high outlier near {item.maximum}, more than three standard deviations above the mean."
            )
        if item.minimum and item.minimum < item.mean - 3 * item.standard_deviation:
            anomalies.append(
                f"{item.column} has a low outlier near {item.minimum}, more than three standard deviations below the mean."
            )

    risks = []
    if dataset.missing_values:
        risks.append("Missing values may bias calculations unless cleaned or imputed.")
    if dataset.duplicate_rows:
        risks.append("Duplicate rows may inflate totals and distort category rankings.")
    if quality < 85:
        risks.append("Data quality is below the recommended threshold for executive reporting.")

    opportunities = category_findings[:3] or [
        "Segment the dataset by the strongest categorical column to uncover concentration."
    ]

    recommendations = [
        "Review missing and duplicate rows before final reporting.",
        "Prioritize the strongest category and numeric metric combinations for management dashboards.",
        "Use correlation and anomaly charts to identify operational drivers worth investigating.",
    ]

    return InsightsResponse(
        executive_summary=(
            f"InsightBoard AI analyzed {dataset.filename} and found a "
            f"{quality:.1f}/100 quality score across {dataset.rows:,} rows. "
            "The dataset is ready for exploratory analytics, chart generation, and business review."
        ),
        top_findings=top_findings + category_findings[:2],
        key_trends=[
            "Trend analysis is available when the dataset includes both date and numeric columns.",
            "Category rankings show where volume or value is concentrated.",
        ],
        anomalies=anomalies or ["No severe numeric outliers were detected using the current rule set."],
        business_risks=risks or ["No major structural data risks were detected."],
        growth_opportunities=opportunities,
        recommendations=recommendations,
        important_kpis={
            "Rows": f"{dataset.rows:,}",
            "Columns": f"{dataset.columns:,}",
            "Missing Values": f"{dataset.missing_values:,}",
            "Duplicate Rows": f"{dataset.duplicate_rows:,}",
            "Quality Score": f"{quality:.1f}/100",
        },
    )


def answer_question(question: str, statistics: StatisticsResponse) -> str:
    normalized = question.lower()

    if "highest" in normalized or "most" in normalized or "best" in normalized:
        for column, values in statistics.top_categories.items():
            if values:
                first = values[0]
                return f"The highest category in {column} is {first['category']} with {first['count']} records."

    if "worst" in normalized or "underperform" in normalized:
        for stat in statistics.summary_statistics:
            if stat.minimum is not None:
                return f"The weakest value detected for {stat.column} is {stat.minimum}. Use filters to inspect the rows behind it."

    if "trend" in normalized or "notice" in normalized:
        return "The strongest trends come from pairing date columns with numeric metrics and comparing category totals over time."

    if "march" in normalized:
        return "If the uploaded dataset contains March dates, filter the date column to March and compare numeric metrics against adjacent months."

    if statistics.summary_statistics:
        stat = statistics.summary_statistics[0]
        return f"{stat.column} has mean {stat.mean}, median {stat.median}, minimum {stat.minimum}, and maximum {stat.maximum}."

    return "The uploaded dataset does not include numeric columns, so category frequency analysis is the best starting point."
