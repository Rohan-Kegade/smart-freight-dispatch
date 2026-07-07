import { cn } from "@/lib/utils"
import type { SortKey } from "@/types/match-assign"

interface SortRowProps {
  shownCount: number
  sort: SortKey
  onSortChange: (sort: SortKey) => void
}

const sortDefs: { v: SortKey; l: string }[] = [
  { v: "best", l: "Best match" },
  { v: "price", l: "Lowest price" },
  { v: "margin", l: "Highest margin" },
  { v: "soonest", l: "Soonest" },
]

export function SortRow({ shownCount, sort, onSortChange }: SortRowProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="flex-shrink-0 text-[11px] font-bold tracking-[.05em] text-[#98a2b3] uppercase">{shownCount} matches</span>
      <div className="flex-1" />
      <span className="flex-shrink-0 text-[12.5px] font-semibold text-[#98a2b3]">Sort by</span>
      <div className="inline-flex flex-wrap gap-0.5 rounded-[9px] bg-[#eef1f4] p-[3px]">
        {sortDefs.map((s) => (
          <button
            key={s.v}
            onClick={() => onSortChange(s.v)}
            className={cn(
              "rounded-[7px] px-3 py-1.5 text-[12.5px] font-bold whitespace-nowrap",
              sort === s.v ? "bg-white text-[#14171c] shadow-[0_1px_2px_rgba(16,24,40,.12)]" : "bg-transparent text-[#8b96a5]"
            )}
          >
            {s.l}
          </button>
        ))}
      </div>
    </div>
  )
}
