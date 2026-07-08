import { cn } from "@/lib/utils"
import type { InProgFilter } from "@/types/request"

interface InProgressSubfilterProps {
  inProg: InProgFilter
  onChange: (value: InProgFilter) => void
}

const DEFS: [InProgFilter, string][] = [
  ["all", "All"],
  ["ontime", "On-time"],
  ["delayed", "Delayed"],
]

export function InProgressSubfilter({ inProg, onChange }: InProgressSubfilterProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 px-4 pt-2.5 sm:px-6">
      <span className="text-[11px] font-bold tracking-[.05em] text-[#98a2b3] uppercase">In-progress</span>
      {DEFS.map(([k, label]) => {
        const on = inProg === k
        const isDelayed = k === "delayed"
        const isOntime = k === "ontime"
        return (
          <button
            key={k}
            onClick={() => onChange(k)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-bold",
              on
                ? isDelayed
                  ? "border-[#dc2626] bg-[#fbe9e9] text-[#c0261c]"
                  : isOntime
                    ? "border-[#16a34a] bg-[#e7f6ec] text-[#15803d]"
                    : "border-[#2563eb] bg-[#e6effd] text-[#1d4ed8]"
                : "border-[#dfe3e8] bg-white text-[#667085]"
            )}
          >
            {k !== "all" && (
              <span className={cn("size-[7px] flex-shrink-0 rounded-full", isDelayed ? "bg-[#dc2626]" : "bg-[#16a34a]")} />
            )}
            {label}
          </button>
        )
      })}
    </div>
  )
}
