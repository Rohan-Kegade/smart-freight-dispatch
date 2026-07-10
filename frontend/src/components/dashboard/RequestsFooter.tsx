import { Clock } from "lucide-react"

interface RequestsFooterProps {
  onTimeCount: number
  delayedCount: number
  onOntime: () => void
  onDelayed: () => void
}

export function RequestsFooter({ onTimeCount, delayedCount, onOntime, onDelayed }: RequestsFooterProps) {
  return (
    <div className="mt-3 flex items-center gap-2 border-t border-dashed border-[var(--border-subtle)] pt-3 text-xs">
      <span className="font-medium text-[var(--text-subtle)]">In-progress:</span>
      <button
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          onOntime()
        }}
        className="inline-flex items-center gap-1.5 rounded-md bg-[var(--status-green-bg)] px-2 py-[3px] text-xs font-semibold text-[var(--status-green-fg)]"
      >
        <span className="size-1.5 rounded-full bg-[var(--status-green-dot)]" />
        {onTimeCount} on-time
      </button>
      <button
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          onDelayed()
        }}
        className="inline-flex items-center gap-1.5 rounded-md border border-[var(--status-red-bg)] bg-[var(--status-red-bg)] px-2 py-[3px] text-xs font-bold text-[var(--status-red-fg)] transition-colors hover:bg-[var(--status-red-bg)]"
      >
        <Clock className="size-3" strokeWidth={2.2} />
        {delayedCount} delayed
      </button>
    </div>
  )
}
