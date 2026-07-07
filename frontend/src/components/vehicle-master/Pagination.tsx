import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface PaginationProps {
  currentPage: number
  totalPages: number
  filteredCount: number
  pageSize: number
  onPrev: () => void
  onNext: () => void
  onGoTo: (page: number) => void
}

export function Pagination({
  currentPage,
  totalPages,
  filteredCount,
  pageSize,
  onPrev,
  onNext,
  onGoTo,
}: PaginationProps) {
  if (filteredCount === 0) return null

  const start = (currentPage - 1) * pageSize
  const rangeText = `${start + 1}–${Math.min(start + pageSize, filteredCount)}`
  const pagerBtnClass =
    "flex size-8 items-center justify-center rounded-lg border border-[#e3e7ec] bg-white text-[#475467] hover:bg-[#f4f6f8]"

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span className="text-[12.5px] text-[#98a2b3]">
        Showing <span className="font-semibold text-[#475467]">{rangeText}</span> of{" "}
        <span className="font-semibold text-[#475467]">{filteredCount}</span>
      </span>
      <div className="flex items-center gap-[5px]">
        <button onClick={onPrev} className={pagerBtnClass}>
          <ChevronLeft className="size-[15px]" strokeWidth={2.2} />
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            onClick={() => onGoTo(p)}
            className={cn(
              "h-8 min-w-8 rounded-lg border px-2 font-mono text-[12.5px] font-bold",
              p === currentPage ? "border-[#2563eb] bg-[#2563eb] text-white" : "border-[#e3e7ec] bg-white text-[#475467]"
            )}
          >
            {p}
          </button>
        ))}
        <button onClick={onNext} className={pagerBtnClass}>
          <ChevronRight className="size-[15px]" strokeWidth={2.2} />
        </button>
      </div>
    </div>
  )
}
