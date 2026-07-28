import { Database, Download, FileSpreadsheet, Gauge, Rows3 } from "lucide-react"
import { NavLink } from "react-router-dom"

import { ChartCard } from "@/components/dashboard/chart-card"
import { StatCard } from "@/components/dashboard/stat-card"
import { NoDatasetState } from "@/components/no-dataset-state"
import { PageHeader } from "@/components/page-header"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ChartRenderer } from "@/components/charts/chart-renderer"
import { useAnalysis } from "@/hooks/use-analysis"
import { useDataset } from "@/hooks/use-dataset"
import { printPdf } from "@/lib/export-utils"
import type { KpiMetric } from "@/types/analytics"

export function DashboardPage() {
  const { setDatasetId } = useDataset()
  const { datasets, dataset, charts, insights, hasDataset } = useAnalysis()

  if (!hasDataset) {
    return (
      <>
        <PageHeader
          eyebrow="Dashboard"
          title="AI-powered business overview"
          description="Upload a dataset to unlock KPIs, visualizations, statistics, and AI-generated recommendations."
        />
        <NoDatasetState />
      </>
    )
  }

  const record = dataset.data?.dataset
  const metrics: KpiMetric[] = record
    ? [
        { label: "Rows", value: record.rows.toLocaleString(), change: "Live", icon: Rows3 },
        { label: "Columns", value: record.columns.toLocaleString(), change: "Detected", icon: Database },
        { label: "Missing Values", value: record.missing_values.toLocaleString(), change: "Profiled", icon: FileSpreadsheet },
        { label: "Quality Score", value: `${record.data_quality_score}%`, change: "Computed", icon: Gauge },
      ]
    : []

  return (
    <>
      <PageHeader
        eyebrow="Dashboard"
        title={record ? record.filename : "Loading dataset"}
        description="Live analytics generated from your uploaded dataset. No static demo data is shown."
        action={
          <Button className="h-10 gap-2" onClick={() => printPdf("InsightBoard AI Dashboard")}>
            <Download className="size-4" aria-hidden="true" />
            Export PDF
          </Button>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <StatCard key={metric.label} metric={metric} />
        ))}
      </section>

      <section className="mt-6 grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
        {charts.data?.slice(0, 2).map((chart) => (
          <ChartCard key={chart.id} title={chart.title} description={chart.reason}>
            <ChartRenderer chart={chart} />
          </ChartCard>
        ))}
      </section>

      <section className="mt-6 grid gap-4 xl:grid-cols-[1fr_0.8fr]">
        <Card className="rounded-xl border-border/80 bg-card shadow-sm">
          <CardHeader>
            <CardTitle>AI Summary</CardTitle>
            <CardDescription>Generated from the active uploaded dataset.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="rounded-xl bg-primary p-5 text-sm leading-6 text-primary-foreground">
              {insights.data?.executive_summary ?? "Generating insight summary..."}
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {insights.data?.top_findings.slice(0, 4).map((finding) => (
                <div key={finding} className="rounded-xl border border-border p-3 text-sm">
                  {finding}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border/80 bg-card shadow-sm">
          <CardHeader>
            <CardTitle>Recent Datasets</CardTitle>
            <CardDescription>Reopen previous local uploads.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {datasets.data?.map((item) => (
              <button
                key={item.id}
                className="w-full rounded-xl border border-border p-3 text-left transition hover:bg-muted/50"
                type="button"
                onClick={() => setDatasetId(item.id)}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="truncate text-sm font-medium">{item.filename}</p>
                  <Badge variant="secondary">{item.rows.toLocaleString()} rows</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Quality {item.data_quality_score}% · {new Date(item.created_at).toLocaleString()}
                </p>
              </button>
            ))}
            <NavLink className={buttonVariants({ variant: "outline", className: "w-full" })} to="/upload">
              Upload another dataset
            </NavLink>
          </CardContent>
        </Card>
      </section>

      <section className="mt-6">
        <Card className="rounded-xl border-border/80 bg-card shadow-sm">
          <CardHeader>
            <CardTitle>Dataset Preview</CardTitle>
            <CardDescription>First rows from the uploaded file.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  {Object.keys(dataset.data?.preview[0] ?? {}).slice(0, 6).map((key) => (
                    <TableHead key={key}>{key}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {dataset.data?.preview.slice(0, 6).map((row, index) => (
                  <TableRow key={index}>
                    {Object.keys(row).slice(0, 6).map((key) => (
                      <TableCell key={key}>{String(row[key] ?? "")}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>
    </>
  )
}
