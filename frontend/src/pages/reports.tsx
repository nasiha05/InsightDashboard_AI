import { Download, FileText, TableProperties } from "lucide-react"

import { NoDatasetState } from "@/components/no-dataset-state"
import { PageHeader } from "@/components/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAnalysis } from "@/hooks/use-analysis"
import { downloadCsv, printPdf } from "@/lib/export-utils"

export function ReportsPage() {
  const { dataset, statistics, insights, hasDataset } = useAnalysis()

  if (!hasDataset) {
    return (
      <>
        <PageHeader eyebrow="Reports" title="Export stakeholder-ready analysis" description="Upload a dataset before exporting reports." />
        <NoDatasetState />
      </>
    )
  }

  const reports = [
    {
      name: "Dashboard Export",
      format: "PDF",
      description: "Print the current dashboard analytics and charts.",
      action: () => printPdf("InsightBoard AI Dashboard"),
    },
    {
      name: "Statistics Export",
      format: "CSV",
      description: "Download mean, median, variance, and spread statistics.",
      action: () => downloadCsv("insightboard-statistics.csv", statistics.data?.summary_statistics ?? []),
    },
    {
      name: "Insights Export",
      format: "PDF",
      description: "Export executive summary, risks, findings, and recommendations.",
      action: () => printPdf("InsightBoard AI Insights"),
    },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Reports"
        title="Export analysis for stakeholders"
        description={`Create reports from ${dataset.data?.dataset.filename ?? "the active dataset"}.`}
      />

      <section className="grid gap-4 md:grid-cols-3">
        {reports.map((report) => (
          <Card key={report.name} className="rounded-xl border-border/80 bg-card shadow-sm">
            <CardHeader>
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                {report.format === "PDF" ? <FileText className="size-5" /> : <TableProperties className="size-5" />}
              </div>
              <CardTitle>{report.name}</CardTitle>
              <CardDescription>{report.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between gap-3">
                <Badge variant="outline">{report.format}</Badge>
                <Button className="gap-2" variant="outline" onClick={report.action}>
                  <Download className="size-4" /> Export
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card className="mt-6 rounded-xl border-border/80 bg-card shadow-sm">
        <CardHeader>
          <CardTitle>Report Summary</CardTitle>
          <CardDescription>{insights.data?.executive_summary}</CardDescription>
        </CardHeader>
      </Card>
    </>
  )
}
