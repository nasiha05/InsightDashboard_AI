import {
  BarChart3,
  BrainCircuit,
  FileText,
  LayoutDashboard,
  Settings,
  UploadCloud,
} from "lucide-react"
import { NavLink } from "react-router-dom"

import { cn } from "@/lib/utils"

const navigation = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Upload Dataset", path: "/upload", icon: UploadCloud },
  { label: "Data Explorer", path: "/explorer", icon: BarChart3 },
  { label: "Charts", path: "/charts", icon: BarChart3 },
  { label: "AI Insights", path: "/insights", icon: BrainCircuit },
  { label: "Reports", path: "/reports", icon: FileText },
  { label: "Settings", path: "/settings", icon: Settings },
]

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-border/80 bg-card/95 px-4 py-5 shadow-sm backdrop-blur lg:block">
      <div className="flex items-center gap-3 px-2">
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <BarChart3 className="size-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-base font-semibold tracking-tight">
            InsightBoard AI
          </p>
          <p className="text-xs text-muted-foreground">Business intelligence</p>
        </div>
      </div>

      <nav className="mt-8 space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground",
                  isActive && "bg-primary text-primary-foreground shadow-sm",
                )
              }
            >
              <Icon className="size-4" aria-hidden="true" />
              {item.label}
            </NavLink>
          )
        })}
      </nav>

      <div className="absolute inset-x-4 bottom-5 rounded-xl border border-border bg-background p-4">
        <p className="text-sm font-medium">AI engine</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Dataset profiling, visual recommendations, and executive insights are
          ready.
        </p>
      </div>
    </aside>
  )
}
