import { Component, type ErrorInfo, type ReactNode } from "react"

import { Button } from "@/components/ui/button"

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("InsightBoard AI render failure", error, info)
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    return (
      <main className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
        <div className="max-w-md text-center">
          <p className="text-sm font-medium text-muted-foreground">
            Something went wrong
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            InsightBoard AI could not render this view.
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Refresh the page to restore the dashboard session.
          </p>
          <Button
            className="mt-6"
            type="button"
            onClick={() => window.location.reload()}
          >
            Refresh dashboard
          </Button>
        </div>
      </main>
    )
  }
}
