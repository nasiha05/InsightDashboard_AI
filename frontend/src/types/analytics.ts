export type ColumnKind = "number" | "text" | "date" | "boolean"
export type ChartType =
  | "line"
  | "bar"
  | "horizontal_bar"
  | "pie"
  | "histogram"
  | "scatter"
  | "heatmap"

export interface DatasetRecord {
  id: number
  filename: string
  rows: number
  columns: number
  size_bytes: number
  missing_values: number
  duplicate_rows: number
  data_quality_score: number
  created_at: string
}

export interface ColumnProfile {
  name: string
  dtype: string
  kind: ColumnKind
  null_count: number
  unique_count: number
  sample: string | null
}

export interface DatasetProfile {
  dataset: DatasetRecord
  numeric_columns: string[]
  text_columns: string[]
  date_columns: string[]
  boolean_columns: string[]
  column_profiles: ColumnProfile[]
  preview: Record<string, unknown>[]
}

export interface SummaryStats {
  column: string
  mean: number | null
  median: number | null
  mode: string | null
  minimum: number | null
  maximum: number | null
  variance: number | null
  standard_deviation: number | null
  missing_values: number
  unique_values: number
}

export interface StatisticsResponse {
  dataset: DatasetRecord
  summary_statistics: SummaryStats[]
  correlation_matrix: Record<string, Record<string, number>>
  top_categories: Record<string, Array<Record<string, unknown>>>
  distributions: Record<string, Array<Record<string, unknown>>>
}

export interface ChartRecommendation {
  id: string
  title: string
  chart_type: ChartType
  x_axis: string | null
  y_axis: string | null
  reason: string
  data: Array<Record<string, unknown>>
}

export interface InsightsResponse {
  executive_summary: string
  top_findings: string[]
  key_trends: string[]
  anomalies: string[]
  business_risks: string[]
  growth_opportunities: string[]
  recommendations: string[]
  important_kpis: Record<string, string>
}

export interface KpiMetric {
  label: string
  value: string
  change: string
  icon: import("lucide-react").LucideIcon
}
