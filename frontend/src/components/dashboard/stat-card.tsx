import { ArrowUpRight } from "lucide-react"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import type { KpiMetric } from "@/types/analytics"

export function StatCard({ metric }: { metric: KpiMetric }) {
  const Icon = metric.icon

  return (
    <Card className="rounded-xl border-border/80 bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <p className="text-sm font-medium text-muted-foreground">
          {metric.label}
        </p>
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-end justify-between gap-3">
          <p className="text-2xl font-semibold tracking-tight">
            {metric.value}
          </p>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
            {metric.change}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
