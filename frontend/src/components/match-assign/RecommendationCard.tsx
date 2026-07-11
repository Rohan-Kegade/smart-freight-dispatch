import { ChevronDown, Clock, Sparkles, Star, TriangleAlert } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { ScoreRing } from "@/components/match-assign/ScoreRing"
import { VehicleTypeIcon } from "@/components/vehicle-master/VehicleTypeIcon"
import { certColor, formatInr, marginMeta } from "@/lib/match-utils"
import type { MatchRecommendation } from "@/types/match-assign"

interface RecommendationCardProps {
  rec: MatchRecommendation
  isTop: boolean
  breakdownOpen: boolean
  onToggleBreakdown: () => void
  onConfirm: () => void
  onDetails: () => void
}

export function RecommendationCard({ rec, isTop, breakdownOpen, onToggleBreakdown, onConfirm, onDetails }: RecommendationCardProps) {
  const { t } = useTranslation("matchAssign")
  const m = marginMeta(rec.cost, rec.quoted)

  return (
    <div
      className={cn(
        "animate-in fade-in slide-in-from-bottom-1 relative rounded-[14px] bg-[var(--surface-card)] duration-200",
        isTop ? "border-[1.5px] border-[var(--status-blue-bg)] shadow-[0_4px_18px_rgba(37,99,235,.1)]" : "border border-[var(--border-subtle)] shadow-[0_1px_2px_rgba(16,24,40,.04)]"
      )}
    >
      {isTop && (
        <div className="absolute -top-[11px] left-[18px] inline-flex items-center gap-[5px] rounded-full bg-[var(--status-blue-dot)] px-[11px] py-1 text-[11px] font-bold tracking-[.02em] text-white shadow-[0_2px_8px_rgba(37,99,235,.35)]">
          <Star className="size-3 fill-current" strokeWidth={0} />
          {t("Recommended")}
        </div>
      )}

      <div className={cn("p-4 sm:p-5", isTop && "pt-6")}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-wrap items-center gap-3.5">
            <div className="relative flex-shrink-0">
              <ScoreRing score={rec.score}>
                <span className="text-[15px] font-extrabold text-[var(--text-heading)]">{rec.score}</span>
                <span className="text-[8px] font-bold tracking-[.03em] text-[var(--text-subtle)]">{t("MATCH")}</span>
              </ScoreRing>
              <div className="absolute -top-1 -left-1 flex size-5 items-center justify-center rounded-full border-2 border-white bg-[var(--pill-dark-bg)] text-[11px] font-bold text-white">
                {rec.rank}
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[var(--status-cyan-fg)]">
                  <VehicleTypeIcon type={rec.type} size={16} />
                </span>
                <span className="font-mono text-sm font-semibold text-[var(--text-heading)]">{rec.plate}</span>
              </div>
              <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                {rec.typeName} · {rec.capacity}
              </div>
            </div>
          </div>

          <div className="flex flex-shrink-0 items-center gap-2.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] px-3 py-2">
            <div className="flex size-[34px] flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#64748b] to-[#475569] text-xs font-bold text-white">
              {rec.initials}
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-bold whitespace-nowrap text-[var(--text-heading)]">{rec.driver}</div>
              <div className="mt-[3px] flex flex-wrap gap-1">
                {rec.certs.map((c) => {
                  const cc = certColor(c)
                  return (
                    <span key={c} className="rounded-full px-[7px] py-0.5 text-[10px] font-bold" style={{ background: cc.bg, color: cc.color }}>
                      {c}
                    </span>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3.5">
          <div className="flex flex-shrink-0 items-center gap-2">
            <Clock className="size-[15px] text-[var(--text-muted)]" strokeWidth={2} />
            <span className="text-[13px] font-bold text-[var(--text-body)]">{rec.slot}</span>
          </div>
          <div className="relative h-[22px] min-w-[160px] flex-1 overflow-hidden rounded-md bg-[var(--status-grey-light-bg)]">
            <div
              className="absolute top-[3px] bottom-[3px] rounded-[4px] bg-[var(--border-subtle)]"
              style={{ left: "4%", width: `${rec.slotFit[0] * 100 - 4}%` }}
              title={t("Earlier committed trip")}
            />
            <div
              className="absolute top-[3px] bottom-[3px] rounded-[4px] shadow-[0_1px_3px_rgba(0,0,0,.15)]"
              style={{ left: `${rec.slotFit[1] * 100}%`, width: `${(rec.slotFit[2] - rec.slotFit[1]) * 100}%`, background: "var(--gantt-block-scheduled-bg)" }}
              title={t("This proposed slot")}
            />
            <div
              className="absolute top-[3px] bottom-[3px] rounded-[4px] bg-[var(--border-subtle)]"
              style={{ left: `${rec.slotFit[3] * 100}%`, right: "4%" }}
              title={t("Next committed trip")}
            />
            <div className="absolute top-0 bottom-0 w-0.5 bg-[rgba(220,38,38,.6)]" style={{ left: `${rec.slotFit[1] * 100 - 2}%` }} />
          </div>
        </div>

        <div className="mt-3.5 flex gap-2.5 rounded-[11px] border border-[var(--status-blue-bg)] bg-[var(--status-blue-bg)] p-3">
          <span className="mt-px flex size-[22px] flex-shrink-0 items-center justify-center rounded-[7px] bg-gradient-to-br from-[#6366f1] to-[#4f46e5] text-white">
            <Sparkles className="size-3" strokeWidth={2} />
          </span>
          <span className="text-[13px] leading-[1.6] text-[var(--text-body)]">{rec.explanation}</span>
        </div>

        {rec.warnings.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-[7px]">
            {rec.warnings.map((w) => (
              <span
                key={w.label}
                className="inline-flex items-center gap-[5px] rounded-full px-2.5 py-1 text-[11.5px] font-bold"
                style={w.level === "red" ? { background: "var(--status-red-bg)", color: "var(--status-red-fg)" } : { background: "var(--status-amber-bg)", color: "var(--status-amber-fg)" }}
              >
                <TriangleAlert className="size-3 flex-shrink-0" strokeWidth={2.2} />
                {w.label}
              </span>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3.5">
          <div className="flex flex-wrap items-end gap-5">
            <div>
              <div className="mb-[3px] text-[10px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Est. cost")}</div>
              <div className="font-mono text-[19px] font-extrabold tracking-[-.01em] text-[var(--text-heading)]">{formatInr(rec.cost)}</div>
            </div>
            <div>
              <div className="mb-[3px] text-[10px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Quoted")}</div>
              <div className="font-mono text-sm font-semibold text-[var(--text-muted)]">{formatInr(rec.quoted)}</div>
            </div>
            <div>
              <div className="mb-[3px] text-[10px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Margin")}</div>
              <div className="inline-flex items-center rounded-[7px] px-2.5 py-0.5 font-mono text-[15px] font-extrabold" style={{ color: m.color, background: m.bg }}>
                {m.label}
              </div>
            </div>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault()
                onToggleBreakdown()
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--text-muted)]"
            >
              <ChevronDown className={cn("size-[13px] transition-transform", breakdownOpen && "rotate-180")} strokeWidth={2.2} />
              {t("Cost breakdown")}
            </a>
          </div>
        </div>

        {breakdownOpen && (
          <div className="mt-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] px-3.5">
            {rec.breakdown.map(([label, value], i) => (
              <div
                key={label}
                className={cn("flex items-center justify-between gap-3 py-2", i < rec.breakdown.length - 1 && "border-b border-[var(--border-subtle)]")}
              >
                <span className="text-[12.5px] text-[var(--text-muted)]">{label}</span>
                <span className="font-mono text-[12.5px] font-bold text-[var(--text-body)]">{value}</span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            onClick={onConfirm}
            className="inline-flex flex-1 items-center justify-center gap-[7px] rounded-[10px] border-none bg-[var(--status-blue-dot)] px-[18px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 sm:flex-none"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
              <polyline points="4 12 10 18 20 6" />
            </svg>
            {t("Confirm this match")}
          </button>
          <button
            onClick={onDetails}
            className="flex-1 rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-[18px] py-2.5 text-[13.5px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)] sm:flex-none"
          >
            {t("Full details")}
          </button>
        </div>
      </div>
    </div>
  )
}
