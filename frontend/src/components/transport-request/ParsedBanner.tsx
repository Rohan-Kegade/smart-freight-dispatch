import { Check, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface ParsedBannerProps {
  filledCount: number
  verifyCount: number
  showOriginal: boolean
  onToggleOriginal: () => void
  originalText: string
}

export function ParsedBanner({ filledCount, verifyCount, showOriginal, onToggleOriginal, originalText }: ParsedBannerProps) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--status-green-bg)] bg-[var(--status-green-bg)] px-[15px] py-[11px]">
        <div className="flex min-w-0 items-center gap-2.5">
          <Check className="size-[18px] flex-shrink-0 text-[var(--status-green-fg)]" strokeWidth={2.2} />
          <span className="text-[13px] font-bold text-[var(--status-green-fg)]">Extracted {filledCount} fields.</span>
          <span className="text-[13px] font-semibold text-[var(--status-amber-fg)]">{verifyCount} need your review.</span>
        </div>
        <button
          onClick={onToggleOriginal}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--surface-card)] px-[11px] py-1.5 text-xs font-bold text-[var(--text-body)]"
        >
          <ChevronDown className={cn("size-3.5 transition-transform", showOriginal && "rotate-180")} strokeWidth={2.2} />
          Original input
        </button>
      </div>
      {showOriginal && (
        <div className="rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-[13px] text-[13.5px] leading-relaxed text-[var(--text-body)] italic">
          "{originalText}"
        </div>
      )}
    </>
  )
}
