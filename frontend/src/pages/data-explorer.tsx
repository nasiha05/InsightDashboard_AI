import { Download, Filter, Search } from "lucide-react"
import { useMemo, useState } from "react"

import { NoDatasetState } from "@/components/no-dataset-state"
import { PageHeader } from "@/components/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useAnalysis } from "@/hooks/use-analysis"
import { downloadCsv } from "@/lib/export-utils"

export function DataExplorerPage() {
  const { dataset, statistics, hasDataset } = useAnalysis()
  const [search, setSearch] = useState("")
  const [kind, setKind] = useState("all")
  const [selectedColumn, setSelectedColumn] = useState("all")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")

  const columns = useMemo(() => {
    const all = dataset.data?.column_profiles ?? []
    return all.filter((column) => {
      const matchesSearch = column.name.toLowerCase().includes(search.toLowerCase())
      const matchesKind = kind === "all" || column.kind === kind
      return matchesSearch && matchesKind
    })
  }, [dataset.data?.column_profiles, kind, search])

  const categoryColumn = dataset.data?.text_columns[0]
  const dateColumn = dataset.data?.date_columns[0]
  const categoryOptions = useMemo(() => {
    if (!categoryColumn) return []
    return Array.from(
      new Set((dataset.data?.preview ?? []).map((row) => String(row[categoryColumn] ?? ""))),
    ).filter(Boolean)
  }, [categoryColumn, dataset.data?.preview])

  const previewRows = useMemo(() => {
    return (dataset.data?.preview ?? []).filter((row) => {
      const rowText = Object.values(row).join(" ").toLowerCase()
      const matchesSearch = rowText.includes(search.toLowerCase())
      const matchesColumn =
        selectedColumn === "all" || String(row[selectedColumn] ?? "").length > 0
      const matchesCategory =
        selectedCategory === "all" ||
        (categoryColumn && String(row[categoryColumn] ?? "") === selectedCategory)
      const rowDate = dateColumn ? new Date(String(row[dateColumn])) : null
      const matchesFrom =
        !dateFrom || !rowDate || rowDate >= new Date(`${dateFrom}T00:00:00`)
      const matchesTo =
        !dateTo || !rowDate || rowDate <= new Date(`${dateTo}T23:59:59`)
      return matchesSearch && matchesColumn && matchesCategory && matchesFrom && matchesTo
    })
  }, [
    categoryColumn,
    dataset.data?.preview,
    dateColumn,
    dateFrom,
    dateTo,
    search,
    selectedCategory,
    selectedColumn,
  ])

  if (!hasDataset) {
    return (
      <>
        <PageHeader eyebrow="Data Explorer" title="Profile, filter, and visualize datasets" description="Upload a dataset before exploring columns, statistics, and rows." />
        <NoDatasetState />
      </>
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Data Explorer"
        title="Explore uploaded data"
        description="Search columns, inspect types, review preview rows, and export computed statistics."
        action={
          <div className="flex gap-2">
            <Button variant="outline" className="h-10 gap-2">
              <Filter className="size-4" /> Filters
            </Button>
            <Button
              className="h-10 gap-2"
              onClick={() => downloadCsv("insightboard-statistics.csv", statistics.data?.summary_statistics ?? [])}
            >
              <Download className="size-4" /> Statistics CSV
            </Button>
          </div>
        }
      />

      <section className="mb-4 grid gap-3 md:grid-cols-[1fr_180px_180px] xl:grid-cols-[1fr_170px_170px_170px_170px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="h-10 pl-9" placeholder="Search columns..." value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <select className="h-10 rounded-lg border border-input bg-background px-3 text-sm" value={kind} onChange={(event) => setKind(event.target.value)}>
          <option value="all">All column types</option>
          <option value="number">Numeric</option>
          <option value="text">Text</option>
          <option value="date">Date</option>
          <option value="boolean">Boolean</option>
        </select>
        <select className="h-10 rounded-lg border border-input bg-background px-3 text-sm" value={selectedColumn} onChange={(event) => setSelectedColumn(event.target.value)}>
          <option value="all">All columns</option>
          {dataset.data?.column_profiles.map((column) => (
            <option key={column.name} value={column.name}>{column.name}</option>
          ))}
        </select>
        <select className="h-10 rounded-lg border border-input bg-background px-3 text-sm" value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)}>
          <option value="all">All categories</option>
          {categoryOptions.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <Input className="h-10" type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} />
          <Input className="h-10" type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} />
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_0.85fr]">
        <Card className="rounded-xl border-border/80 bg-card shadow-sm">
          <CardHeader>
            <CardTitle>Column detection</CardTitle>
            <CardDescription>Detected by Pandas on the backend.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Column</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Missing</TableHead>
                  <TableHead>Unique</TableHead>
                  <TableHead>Sample</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {columns.map((column) => (
                  <TableRow key={column.name}>
                    <TableCell className="font-medium">{column.name}</TableCell>
                    <TableCell><Badge variant="outline">{column.kind}</Badge></TableCell>
                    <TableCell>{column.null_count}</TableCell>
                    <TableCell>{column.unique_count}</TableCell>
                    <TableCell>{column.sample}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border/80 bg-card shadow-sm">
          <CardHeader>
            <CardTitle>Summary statistics</CardTitle>
            <CardDescription>Mean, median, mode, variance, and spread.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {statistics.data?.summary_statistics.map((stat) => (
              <div key={stat.column} className="rounded-xl border border-border p-3">
                <p className="text-sm font-semibold">{stat.column}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Mean {stat.mean ?? "n/a"} · Median {stat.median ?? "n/a"} · Std {stat.standard_deviation ?? "n/a"}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <Card className="mt-6 rounded-xl border-border/80 bg-card shadow-sm">
        <CardHeader>
          <CardTitle>Dataset Preview</CardTitle>
          <CardDescription>Rows returned from the current uploaded dataset.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                {Object.keys(previewRows[0] ?? dataset.data?.preview[0] ?? {}).slice(0, 8).map((key) => <TableHead key={key}>{key}</TableHead>)}
              </TableRow>
            </TableHeader>
            <TableBody>
              {previewRows.map((row, index) => (
                <TableRow key={index}>
                  {Object.keys(row).slice(0, 8).map((key) => <TableCell key={key}>{String(row[key] ?? "")}</TableCell>)}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  )
}
