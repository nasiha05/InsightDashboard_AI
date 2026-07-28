import { useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { AlertCircle, CheckCircle2, FileSpreadsheet, UploadCloud } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Toast } from "@/components/toast"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { uploadDataset } from "@/services/api"
import type { DatasetProfile } from "@/types/analytics"
import { useDataset } from "@/hooks/use-dataset"

const maxFileSize = 25 * 1024 * 1024

export function UploadDatasetPage() {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const queryClient = useQueryClient()
  const { setDatasetId } = useDataset()
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [profile, setProfile] = useState<DatasetProfile | null>(null)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState("")
  const [isDragging, setIsDragging] = useState(false)
  const [toast, setToast] = useState("")

  function validateFile(file: File) {
    const extension = file.name.toLowerCase().split(".").pop()
    if (!["csv", "xlsx"].includes(extension ?? "")) {
      return "Please upload a CSV or Excel .xlsx file."
    }
    if (file.size > maxFileSize) {
      return "File is too large. Maximum upload size is 25MB."
    }
    return ""
  }

  function handleFile(file: File) {
    const validationError = validateFile(file)
    setError(validationError)
    setSelectedFile(validationError ? null : file)
    setProfile(null)
    setProgress(0)
  }

  async function startUpload() {
    if (!selectedFile) return
    setError("")
    try {
      const result = await uploadDataset(selectedFile, setProgress)
      setProfile(result)
      setDatasetId(result.dataset.id)
      await queryClient.invalidateQueries()
      setToast(`${result.dataset.filename} uploaded and analyzed`)
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed")
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Upload Dataset"
        title="Import CSV or Excel files"
        description="Drag, validate, upload, and profile datasets through the FastAPI backend."
      />

      <section className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <Card className="rounded-xl border-border/80 bg-card shadow-sm">
          <CardHeader>
            <CardTitle>Dataset upload</CardTitle>
            <CardDescription>CSV and Excel files up to 25MB are supported.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div
              className={`flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center transition ${isDragging ? "border-primary bg-primary/5" : "border-border bg-muted/30"}`}
              onDragOver={(event) => {
                event.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(event) => {
                event.preventDefault()
                setIsDragging(false)
                const file = event.dataTransfer.files[0]
                if (file) handleFile(file)
              }}
            >
              <UploadCloud className="size-11 text-muted-foreground" />
              <h2 className="mt-4 text-lg font-semibold">Drop your dataset here</h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                InsightBoard AI will upload the file, detect columns, calculate quality, and generate charts.
              </p>
              <input
                ref={inputRef}
                className="sr-only"
                type="file"
                accept=".csv,.xlsx"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) handleFile(file)
                }}
              />
              <Button className="mt-5 h-10" type="button" onClick={() => inputRef.current?.click()}>
                Browse files
              </Button>
            </div>

            {selectedFile ? (
              <div className="rounded-xl border border-border p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <FileSpreadsheet className="size-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{selectedFile.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)}MB
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary">Valid file</Badge>
                </div>
                <div className="mt-4 h-3 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
                </div>
                <Button className="mt-4 h-10 w-full" onClick={startUpload}>
                  Upload and analyze
                </Button>
              </div>
            ) : null}

            {error ? (
              <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircle className="size-4" />
                {error}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="rounded-xl border-border/80 bg-card shadow-sm">
            <CardHeader>
              <CardTitle>Analysis status</CardTitle>
              <CardDescription>Backend processing result.</CardDescription>
            </CardHeader>
            <CardContent>
              {profile ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="size-4" />
                    Upload complete
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      ["Rows", profile.dataset.rows.toLocaleString()],
                      ["Columns", profile.dataset.columns.toLocaleString()],
                      ["Missing", profile.dataset.missing_values.toLocaleString()],
                      ["Duplicates", profile.dataset.duplicate_rows.toLocaleString()],
                      ["Quality", `${profile.dataset.data_quality_score}%`],
                      ["Size", `${(profile.dataset.size_bytes / 1024).toFixed(1)}KB`],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-xl border p-3">
                        <p className="text-xs text-muted-foreground">{label}</p>
                        <p className="mt-1 text-lg font-semibold">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm leading-6 text-muted-foreground">
                  Select a valid file and upload it to see dataset preview and quality checks.
                </p>
              )}
            </CardContent>
          </Card>

          {profile ? (
            <Card className="rounded-xl border-border/80 bg-card shadow-sm">
              <CardHeader>
                <CardTitle>Column detection</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {profile.column_profiles.map((column) => (
                  <div key={column.name} className="flex items-center justify-between rounded-xl border border-border p-3">
                    <div>
                      <p className="text-sm font-medium">{column.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {column.unique_count} unique · {column.null_count} missing
                      </p>
                    </div>
                    <Badge variant="outline">{column.kind}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </div>
      </section>

      {profile ? (
        <Card className="mt-6 rounded-xl border-border/80 bg-card shadow-sm">
          <CardHeader>
            <CardTitle>Dataset Preview</CardTitle>
            <CardDescription>Preview returned by the FastAPI backend.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  {Object.keys(profile.preview[0] ?? {}).slice(0, 8).map((key) => (
                    <TableHead key={key}>{key}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {profile.preview.map((row, index) => (
                  <TableRow key={index}>
                    {Object.keys(row).slice(0, 8).map((key) => (
                      <TableCell key={key}>{String(row[key] ?? "")}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : null}

      {toast ? <Toast message={toast} onDismiss={() => setToast("")} /> : null}
    </>
  )
}
