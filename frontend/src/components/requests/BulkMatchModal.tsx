import { Check, X } from "lucide-react"
import { Link } from "react-router-dom"
import type { BulkMatchResult } from "@/types/request"

interface BulkMatchModalProps {
  stage: "run" | "done"
  n: number
  results: BulkMatchResult[]
  onBackdropClick: () => void
  onClose: () => void
  onReviewManually: () => void
}

export function BulkMatchModal({ stage, n, results, onBackdropClick, onClose, onReviewManually }: BulkMatchModalProps) {
  const okCount = results.filter((r) => r.ok).length
  const reviewCount = results.length - okCount
  const allOk = stage === "done" && reviewCount === 0
  const hasReview = stage === "done" && reviewCount > 0
  const title = reviewCount === 0 ? `${okCount} of ${okCount} matched successfully` : `${okCount} matched, ${reviewCount} need manual review`

  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[170] bg-[rgba(8,12,20,.5)] duration-150" onClick={onBackdropClick} />
      <div className="animate-in fade-in zoom-in-95 fixed top-1/2 left-1/2 z-[180] max-h-[88vh] w-[92vw] max-w-[460px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-6 shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
        {stage === "run" && (
          <div className="px-1.5 pt-3.5 text-center">
            <div className="mx-auto size-[46px] animate-spin rounded-full border-4 border-[#eef1f4] border-t-[#2563eb]" />
            <div className="mt-[18px] text-base font-extrabold tracking-tight">Finding matches for {n} requests…</div>
            <div className="mt-1.5 text-[13px] text-[#98a2b3]">Running the matching engine against available fleet</div>
            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[#eef1f4]">
              <div className="h-full w-[70%] rounded-full bg-[#2563eb] transition-[width] duration-300" />
            </div>
          </div>
        )}

        {stage === "done" && (
          <>
            <div className="mb-1.5 flex items-start justify-between gap-2.5">
              <div className="flex items-center gap-[11px]">
                <div
                  className="animate-in zoom-in flex size-10 flex-shrink-0 items-center justify-center rounded-full duration-300"
                  style={{ background: hasReview ? "#d97706" : "#16a34a" }}
                >
                  <Check className="size-[22px] text-white" strokeWidth={2.6} />
                </div>
                <div>
                  <div className="text-base font-extrabold tracking-tight">{title}</div>
                  <div className="text-[12.5px] text-[#98a2b3]">Batch matching complete</div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border-none bg-[#f4f6f8] text-[#667085]"
              >
                <X className="size-[18px]" strokeWidth={2} />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              {results.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center gap-[11px] rounded-[11px] border p-[11px_13px]"
                  style={{ background: r.ok ? "#f4fbf6" : "#fffaf1", borderColor: r.ok ? "#daf0e1" : "#f2e4c8" }}
                >
                  <span
                    className="flex size-6 flex-shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold text-white"
                    style={{ background: r.ok ? "#16a34a" : "#d97706" }}
                  >
                    {r.ok ? "✓" : "!"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-[7px]">
                      <span className="font-mono text-[12.5px] font-semibold text-[#14171c]">{r.id}</span>
                      <span className="text-xs text-[#98a2b3]">{r.client}</span>
                    </div>
                    <div className="mt-0.5 text-xs font-semibold" style={{ color: r.ok ? "#15803d" : "#b45309" }}>
                      {r.ok ? "Matched — top recommendation at 90%+ confidence" : "No confident match — needs manual review"}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-[18px] flex gap-[9px]">
              <button onClick={onClose} className="flex-1 rounded-[10px] border border-[#d5dae1] bg-white p-[11px] text-[13.5px] font-bold text-[#475467]">
                Close
              </button>
              {hasReview && (
                <button onClick={onReviewManually} className="flex-[2] rounded-[10px] border-none bg-[#d97706] p-[11px] text-[13.5px] font-bold text-white">
                  Review {reviewCount} manually
                </button>
              )}
              {allOk && (
                <Link
                  to="/schedule"
                  className="flex flex-[2] items-center justify-center rounded-[10px] border-none bg-[#2563eb] p-[11px] text-[13.5px] font-bold text-white no-underline"
                >
                  View on Gantt
                </Link>
              )}
            </div>
          </>
        )}
      </div>
    </>
  )
}
