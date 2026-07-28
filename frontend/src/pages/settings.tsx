import { Moon, UserRound } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useTheme } from "@/hooks/use-theme"

export function SettingsPage() {
  const { theme, toggleTheme } = useTheme()

  return (
    <>
      <PageHeader
        eyebrow="Settings"
        title="Workspace preferences"
        description="Manage profile details, interface theme, and product information for InsightBoard AI."
      />

      <section className="grid gap-4 xl:grid-cols-[0.9fr_1fr]">
        <Card className="rounded-xl border-border/80 bg-card shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <UserRound className="size-5" aria-hidden="true" />
              </div>
              <div>
                <CardTitle>User profile</CardTitle>
                <CardDescription>UI-only portfolio settings.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="grid gap-2 text-sm font-medium">
              Name
              <Input className="h-10" defaultValue="Nasiha Ahmed" />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Role
              <Input className="h-10" defaultValue="Data Analyst" />
            </label>
            <Button className="h-10">Save profile</Button>
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border/80 bg-card shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Moon className="size-5" aria-hidden="true" />
              </div>
              <div>
                <CardTitle>Appearance</CardTitle>
                <CardDescription>Switch between light and dark mode.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-4 rounded-xl border border-border p-4">
            <div>
              <p className="text-sm font-medium">Current theme</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Optimized for dashboard readability and long sessions.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{theme}</Badge>
              <Button variant="outline" onClick={toggleTheme}>
                Toggle
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      <Card className="mt-6 rounded-xl border-border/80 bg-card shadow-sm">
        <CardHeader>
          <CardTitle>About InsightBoard AI</CardTitle>
          <CardDescription>
            A full-stack portfolio SaaS product for business intelligence,
            automated visualization, and AI-generated insight workflows.
          </CardDescription>
        </CardHeader>
      </Card>
    </>
  )
}
