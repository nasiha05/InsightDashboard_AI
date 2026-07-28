import { BarChart3, UploadCloud } from "lucide-react"
import { NavLink } from "react-router-dom"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export function NoDatasetState() {
  return (
    <Card className="rounded-xl border-border/80 bg-card shadow-sm">
      <CardContent className="flex min-h-[460px] flex-col items-center justify-center p-8 text-center">
        <div className="relative">
          <div className="flex size-24 items-center justify-center rounded-3xl bg-primary/10 text-primary">
            <BarChart3 className="size-12" aria-hidden="true" />
          </div>
          <div className="absolute -right-3 -top-3 flex size-10 items-center justify-center rounded-xl bg-background shadow-md ring-1 ring-border">
            <UploadCloud className="size-5 text-muted-foreground" />
          </div>
        </div>
        <h2 className="mt-6 text-2xl font-semibold tracking-tight">
          Upload a dataset to begin analysis.
        </h2>
        <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          InsightBoard AI will profile your CSV or Excel file, generate smart
          charts, calculate statistics, and create executive insights.
        </p>
        <NavLink
          className={buttonVariants({ className: "mt-6 h-10 gap-2" })}
          to="/upload"
        >
          <UploadCloud className="size-4" aria-hidden="true" />
          Upload Dataset
        </NavLink>
      </CardContent>
    </Card>
  )
}
