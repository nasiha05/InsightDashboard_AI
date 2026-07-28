import { Download, Maximize2 } from "lucide-react"
import { useMemo, useState } from "react"

import { ChartRenderer } from "@/components/charts/chart-renderer"
import { ChartCard } from "@/components/dashboard/chart-card"
import { NoDatasetState } from "@/components/no-dataset-state"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAnalysis } from "@/hooks/use-analysis"
import { exportChartAsPng } from "@/lib/export-utils"

export function ChartsPage() {
  const { charts, hasDataset } = useAnalysis()
  const [chartType, setChartType] = useState("all")
  const [search, setSearch] = useState("")

  const filteredCharts = useMemo(() => {
    return (charts.data ?? []).filter((chart) => {
      const matchesType = chartType === "all" || chart.chart_type === chartType
      const matchesSearch = chart.title.toLowerCase().includes(search.toLowerCase())
      return matchesType && matchesSearch
    })
  }, [chartType, charts.data, search])

  if (!hasDataset) {
    return (
      <>
        <PageHeader eyebrow="Charts" title="Smart chart generation" description="Upload a dataset before InsightBoard AI generates charts." />
        <NoDatasetState />
      </>
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Charts"
        title="Dynamic visualizations"
        description="Charts are selected automatically based on detected column combinations."
      />

      <section className="mb-4 grid gap-3 md:grid-cols-[1fr_240px]">
        <Input className="h-10" placeholder="Search charts..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <select className="h-10 rounded-lg border border-input bg-background px-3 text-sm" value={chartType} onChange={(event) => setChartType(event.target.value)}>
          <option value="all">All chart types</option>
          <option value="line">Line</option>
          <option value="bar">Bar</option>
          <option value="horizontal_bar">Horizontal Bar</option>
          <option value="pie">Pie</option>
          <option value="histogram">Histogram</option>
          <option value="scatter">Scatter</option>
          <option value="heatmap">Heatmap</option>
        </select>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        {filteredCharts.map((chart) => (
          <ChartCard key={chart.id} title={chart.title} description={chart.reason}>
            <div id={`chart-${chart.id}`}>
              <ChartRenderer chart={chart} />
            </div>
            <div className="mt-3 flex gap-2">
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => exportChartAsPng(`chart-${chart.id}`, `${chart.id}.png`)}
              >
                <Download className="size-4" /> Export PNG
              </Button>
              <Button variant="outline" className="gap-2">
                <Maximize2 className="size-4" /> Fullscreen
              </Button>
            </div>
          </ChartCard>
        ))}
      </section>
    </>
  )
}
