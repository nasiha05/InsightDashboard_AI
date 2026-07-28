import { CheckCircle2, X } from "lucide-react"

import { Button } from "@/components/ui/button"

interface ToastProps {
  message: string
  onDismiss: () => void
}

export function Toast({ message, onDismiss }: ToastProps) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm shadow-xl">
      <CheckCircle2 className="size-5 text-emerald-500" aria-hidden="true" />
      <p className="flex-1">{message}</p>
      <Button variant="ghost" size="icon-sm" onClick={onDismiss}>
        <X className="size-4" aria-hidden="true" />
      </Button>
    </div>
  )
}
