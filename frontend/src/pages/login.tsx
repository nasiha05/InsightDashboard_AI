import { BarChart3, LockKeyhole, Mail } from "lucide-react"
import { NavLink } from "react-router-dom"

import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"

export function LoginPage() {
  return (
    <main className="grid min-h-screen bg-background text-foreground lg:grid-cols-[1fr_0.95fr]">
      <section className="flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <BarChart3 className="size-5" aria-hidden="true" />
          </div>
          <span className="font-semibold tracking-tight">InsightBoard AI</span>
        </div>

        <div className="my-12 max-w-xl">
          <p className="text-sm font-medium text-muted-foreground">
            AI business intelligence
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
            Turn messy spreadsheets into clear executive decisions.
          </h1>
          <p className="mt-5 text-base leading-7 text-muted-foreground">
            Upload datasets, generate charts, ask natural language questions,
            and export stakeholder-ready reports from one polished workspace.
          </p>
        </div>

        <p className="text-sm text-muted-foreground">
          Portfolio demo. Authentication UI only.
        </p>
      </section>

      <section className="flex items-center justify-center border-t border-border bg-muted/30 p-6 lg:border-l lg:border-t-0">
        <Card className="w-full max-w-md rounded-xl border-border/80 bg-card shadow-xl">
          <CardHeader>
            <CardTitle>Welcome back</CardTitle>
            <CardDescription>
              Sign in to open your analytics workspace.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="grid gap-2 text-sm font-medium">
              Email
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="h-10 pl-9"
                  defaultValue="nasiha@insightboard.ai"
                  type="email"
                />
              </div>
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Password
              <div className="relative">
                <LockKeyhole className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input className="h-10 pl-9" defaultValue="password" type="password" />
              </div>
            </label>
            <NavLink
              className={buttonVariants({ className: "h-10 w-full" })}
              to="/"
            >
              Sign in
            </NavLink>
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
