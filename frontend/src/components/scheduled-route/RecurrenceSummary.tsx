import { CalendarClock, RotateCw } from "lucide-react"
import { recurrenceSummary } from "@/lib/scheduled-route-utils"
import type { Recurrence } from "@/types/scheduled-route"

interface RecurrenceSummaryProps {
  recurrence: Recurrence
}

export function RecurrenceSummary({ recurrence }: RecurrenceSummaryProps) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold whitespace-nowrap text-[var(--text-body)]">
      {recurrence.pattern === "daily" ? (
        <RotateCw className="size-3.5 flex-shrink-0 text-[var(--text-subtle)]" strokeWidth={2.2} />
      ) : (
        <CalendarClock className="size-3.5 flex-shrink-0 text-[var(--text-subtle)]" strokeWidth={2} />
      )}
      {recurrenceSummary(recurrence)}
    </span>
  )
}
