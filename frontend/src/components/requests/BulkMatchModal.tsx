import { Check, X } from "lucide-react"
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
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
  const { t } = useTranslation("requests")
  const { t: tc } = useTranslation("common")
  const okCount = results.filter((r) => r.ok).length
  const reviewCount = results.length - okCount
  const allOk = stage === "done" && reviewCount === 0
  const hasReview = stage === "done" && reviewCount > 0
  const title =
    reviewCount === 0
      ? t("{{ok}} of {{ok}} matched successfully", { ok: okCount })
      : t("{{ok}} matched, {{review}} need manual review", { ok: okCount, review: reviewCount })

  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[170] bg-[rgba(8,12,20,.5)] duration-150" onClick={onBackdropClick} />
      <div className="animate-in fade-in zoom-in-95 fixed top-1/2 left-1/2 z-[180] max-h-[88vh] w-[92vw] max-w-[460px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-[var(--surface-card)] p-6 shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
        {stage === "run" && (
          <div className="px-1.5 pt-3.5 text-center">
            <div className="mx-auto size-[46px] animate-spin rounded-full border-4 border-[var(--border-subtle)] border-t-[#2563eb]" />
            <div className="mt-[18px] text-base font-extrabold tracking-tight">{t("Finding matches for {{n}} requests…", { n })}</div>
            <div className="mt-1.5 text-[13px] text-[var(--text-subtle)]">{t("Running the matching engine against available fleet")}</div>
            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[var(--border-subtle)]">
              <div className="h-full w-[70%] rounded-full bg-[var(--status-blue-dot)] transition-[width] duration-300" />
            </div>
          </div>
        )}

        {stage === "done" && (
          <>
            <div className="mb-1.5 flex items-start justify-between gap-2.5">
              <div className="flex items-center gap-[11px]">
                <div
                  className="animate-in zoom-in flex size-10 flex-shrink-0 items-center justify-center rounded-full duration-300"
                  style={{ background: hasReview ? "var(--status-amber-dot)" : "var(--status-green-dot)" }}
                >
                  <Check className="size-[22px] text-white" strokeWidth={2.6} />
                </div>
                <div>
                  <div className="text-base font-extrabold tracking-tight">{title}</div>
                  <div className="text-[12.5px] text-[var(--text-subtle)]">{t("Batch matching complete")}</div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border-none bg-[var(--surface-page)] text-[var(--text-muted)]"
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
                    style={{ background: r.ok ? "var(--status-green-dot)" : "var(--status-amber-dot)" }}
                  >
                    {r.ok ? "✓" : "!"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-[7px]">
                      <span className="font-mono text-[12.5px] font-semibold text-[var(--text-heading)]">{r.id}</span>
                      <span className="text-xs text-[var(--text-subtle)]">{r.client}</span>
                    </div>
                    <div className="mt-0.5 text-xs font-semibold" style={{ color: r.ok ? "var(--status-green-fg)" : "var(--status-amber-fg)" }}>
                      {r.ok ? t("Matched — top recommendation at 90%+ confidence") : t("No confident match — needs manual review")}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-[18px] flex gap-[9px]">
              <button onClick={onClose} className="flex-1 rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] p-[11px] text-[13.5px] font-bold text-[var(--text-body)]">
                {tc("close")}
              </button>
              {hasReview && (
                <button onClick={onReviewManually} className="flex-[2] rounded-[10px] border-none bg-[var(--status-amber-dot)] p-[11px] text-[13.5px] font-bold text-white">
                  {t("Review {{count}} manually", { count: reviewCount })}
                </button>
              )}
              {allOk && (
                <Link
                  to="/schedule"
                  className="flex flex-[2] items-center justify-center rounded-[10px] border-none bg-[var(--status-blue-dot)] p-[11px] text-[13.5px] font-bold text-white no-underline"
                >
                  {t("View on Gantt")}
                </Link>
              )}
            </div>
          </>
        )}
      </div>
    </>
  )
}
