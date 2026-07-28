import { Bell, Menu, Moon, Search, Sun } from "lucide-react"
import { NavLink } from "react-router-dom"

import { useTheme } from "@/hooks/use-theme"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function TopNav() {
  const { theme, toggleTheme } = useTheme()
  const mobileLinks = [
    ["Dashboard", "/"],
    ["Upload", "/upload"],
    ["Explorer", "/explorer"],
    ["Charts", "/charts"],
    ["Insights", "/insights"],
    ["Reports", "/reports"],
  ]

  return (
    <header className="sticky top-0 z-10 border-b border-border/80 bg-background/90 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Button
          className="lg:hidden"
          variant="outline"
          size="icon-lg"
          aria-label="Open navigation"
        >
          <Menu className="size-5" aria-hidden="true" />
        </Button>

        <NavLink className="font-semibold tracking-tight lg:hidden" to="/">
          InsightBoard AI
        </NavLink>

        <div className="relative ml-auto hidden w-full max-w-xl md:block">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            className="h-10 rounded-xl bg-muted/50 pl-9"
            placeholder="Search datasets, dashboards, reports..."
            type="search"
          />
        </div>

        <Button
          variant="outline"
          size="icon-lg"
          aria-label="Toggle theme"
          onClick={toggleTheme}
        >
          {theme === "dark" ? (
            <Sun className="size-5" aria-hidden="true" />
          ) : (
            <Moon className="size-5" aria-hidden="true" />
          )}
        </Button>

        <Button variant="outline" size="icon-lg" aria-label="Notifications">
          <Bell className="size-5" aria-hidden="true" />
        </Button>

        <NavLink
          className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-sm"
          to="/settings"
          aria-label="Open profile settings"
        >
          NA
        </NavLink>
      </div>
      <nav className="flex gap-2 overflow-x-auto border-t border-border/70 px-4 py-2 lg:hidden">
        {mobileLinks.map(([label, path]) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium ${
                isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
