import { Clock } from "lucide-react"
import { delayedCount, onTimeCount } from "@/lib/mock-data/dashboard"

interface RequestsFooterProps {
  onOntime: () => void
  onDelayed: () => void
}

export function RequestsFooter({ onOntime, onDelayed }: RequestsFooterProps) {
  return (
    <div className="mt-3 flex items-center gap-2 border-t border-dashed border-[#e6e9ee] pt-3 text-xs">
      <span className="font-medium text-[#98a2b3]">In-progress:</span>
      <button
        onClick={onOntime}
        className="inline-flex items-center gap-1.5 rounded-md bg-[#e7f6ec] px-2 py-[3px] text-xs font-semibold text-[#15803d]"
      >
        <span className="size-1.5 rounded-full bg-[#16a34a]" />
        {onTimeCount} on-time
      </button>
      <button
        onClick={onDelayed}
        className="inline-flex items-center gap-1.5 rounded-md border border-[#f3c9c9] bg-[#fbe9e9] px-2 py-[3px] text-xs font-bold text-[#c0261c] transition-colors hover:bg-[#f8dede]"
      >
        <Clock className="size-3" strokeWidth={2.2} />
        {delayedCount} delayed
      </button>
    </div>
  )
}
