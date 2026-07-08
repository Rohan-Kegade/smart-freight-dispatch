import { cn } from "@/lib/utils"
import type { RequestStatus } from "@/types/request"

interface StatusTabsProps {
  tab: RequestStatus | "all"
  onTabChange: (tab: RequestStatus | "all") => void
  total: number
  counts: Record<RequestStatus, number>
}

const TAB_DEFS: [RequestStatus | "all", string][] = [
  ["all", "All"],
  ["draft", "Draft"],
  ["pending", "Pending Match"],
  ["scheduled", "Scheduled"],
  ["inprogress", "In Progress"],
  ["completed", "Completed"],
  ["cancelled", "Cancelled"],
]

export function StatusTabs({ tab, onTabChange, total, counts }: StatusTabsProps) {
  const countFor = (k: RequestStatus | "all") => (k === "all" ? total : counts[k])

  return (
    <div className="sticky top-[60px] z-40 flex items-center gap-[3px] overflow-x-auto border-b border-[#e6e9ee] bg-[#f4f6f8]/95 px-4 py-2.5 backdrop-blur-md sm:px-5">
      {TAB_DEFS.map(([k, label]) => {
        const on = tab === k
        return (
          <button
            key={k}
            onClick={() => onTabChange(k)}
            className={cn(
              "inline-flex flex-shrink-0 items-center gap-1.5 rounded-[9px] px-3.5 py-2 text-[13px] font-bold whitespace-nowrap",
              on ? "bg-white text-[#14171c] shadow-[0_1px_3px_rgba(16,24,40,.12)]" : "bg-transparent text-[#8b96a5]"
            )}
          >
            {label}
            <span
              className={cn(
                "min-w-5 rounded-full px-[7px] py-px text-center text-[11px] font-bold",
                on ? "bg-[#2563eb] text-white" : "bg-[#e6e9ee] text-[#98a2b3]"
              )}
            >
              {countFor(k)}
            </span>
          </button>
        )
      })}
    </div>
  )
}
