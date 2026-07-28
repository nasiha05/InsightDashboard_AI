import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import type { ChartRecommendation } from "@/types/analytics"

const colors = ["#2563eb", "#14b8a6", "#f59e0b", "#ef4444", "#8b5cf6", "#111827"]

export function ChartRenderer({ chart }: { chart: ChartRecommendation }) {
  if (!chart.data.length) {
    return (
      <div className="flex h-80 items-center justify-center rounded-xl bg-muted/40 text-sm text-muted-foreground">
        Not enough data for this chart.
      </div>
    )
  }

  if (chart.chart_type === "pie") {
    return (
      <ResponsiveContainer width="100%" height={320}>
        <PieChart>
          <Pie data={chart.data} dataKey="value" nameKey="name" innerRadius={64} outerRadius={112}>
            {chart.data.map((_, index) => (
              <Cell key={index} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    )
  }

  if (chart.chart_type === "scatter") {
    return (
      <ResponsiveContainer width="100%" height={320}>
        <ScatterChart margin={{ left: 8, right: 16, top: 16, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey={chart.x_axis ?? "x"} tickLine={false} axisLine={false} />
          <YAxis dataKey={chart.y_axis ?? "y"} tickLine={false} axisLine={false} />
          <Tooltip />
          <Scatter data={chart.data} fill="#2563eb" />
        </ScatterChart>
      </ResponsiveContainer>
    )
  }

  if (chart.chart_type === "heatmap") {
    return (
      <div className="grid h-80 auto-rows-fr gap-2 overflow-auto rounded-xl bg-muted/30 p-3">
        {chart.data.map((item, index) => {
          const value = Number(item.value)
          return (
            <div
              key={index}
              className="grid grid-cols-[1fr_1fr_64px] items-center rounded-lg px-3 py-2 text-xs text-white"
              style={{ backgroundColor: value > 0.65 ? "#111827" : value > 0.25 ? "#2563eb" : value >= 0 ? "#14b8a6" : "#ef4444" }}
            >
              <span>{String(item.x)}</span>
              <span>{String(item.y)}</span>
              <strong>{value.toFixed(2)}</strong>
            </div>
          )
        })}
      </div>
    )
  }

  const isLine = chart.chart_type === "line"
  const layout = chart.chart_type === "horizontal_bar" ? "vertical" : "horizontal"

  return (
    <ResponsiveContainer width="100%" height={320}>
      {isLine ? (
        <LineChart data={chart.data} margin={{ left: -18, right: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} />
          <Tooltip />
          <Line type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={3} dot={false} />
        </LineChart>
      ) : (
        <BarChart data={chart.data} layout={layout} margin={{ left: layout === "vertical" ? 48 : -18, right: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          {layout === "vertical" ? (
            <>
              <XAxis type="number" tickLine={false} axisLine={false} />
              <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} width={90} />
            </>
          ) : (
            <>
              <XAxis dataKey="name" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
            </>
          )}
          <Tooltip />
          <Bar dataKey="value" fill="#2563eb" radius={[8, 8, 0, 0]} />
        </BarChart>
      )}
    </ResponsiveContainer>
  )
}
