import { X } from "lucide-react"
import { useTranslation } from "react-i18next"
import { ScoreRing } from "@/components/match-assign/ScoreRing"
import { VehicleTypeIcon } from "@/components/vehicle-master/VehicleTypeIcon"
import { certColor } from "@/lib/match-utils"
import type { MatchRecommendation } from "@/types/match-assign"

interface DetailsDrawerProps {
  rec: MatchRecommendation
  onClose: () => void
  onConfirm: () => void
}

export function DetailsDrawer({ rec, onClose, onConfirm }: DetailsDrawerProps) {
  const { t } = useTranslation("matchAssign")
  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[150] bg-[rgba(8,12,20,.4)] duration-150" onClick={onClose} />
      <div className="animate-in slide-in-from-right fixed top-0 right-0 bottom-0 z-[160] flex w-[90vw] max-w-[640px] flex-col bg-[var(--surface-card)] shadow-[-8px_0_30px_rgba(8,12,20,.15)] duration-200">
        <div className="flex items-center justify-between gap-2.5 border-b border-[var(--border-subtle)] px-[18px] py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="text-[var(--status-cyan-fg)]">
              <VehicleTypeIcon type={rec.type} size={18} />
            </span>
            <div>
              <div className="font-mono text-[15px] font-semibold">{rec.plate}</div>
              <div className="text-xs text-[var(--text-subtle)]">
                {rec.typeName} · {rec.capacity}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex size-8 flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)]"
          >
            <X className="size-[18px]" strokeWidth={2} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-[18px]">
          <div className="mb-[18px] flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] p-3.5">
            <ScoreRing score={rec.score} size={52}>
              <span className="text-xs font-extrabold text-[var(--text-heading)]">{rec.score}%</span>
            </ScoreRing>
            <div>
              <div className="text-[13px] font-bold">{t("Match confidence")}</div>
              <div className="text-xs text-[var(--text-subtle)]">{rec.confidenceNote}</div>
            </div>
          </div>

          <div className="mb-2.5 text-[11px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Driver")}</div>
          <div className="mb-1.5 flex items-center gap-3">
            <div className="flex size-11 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#64748b] to-[#475569] text-[15px] font-bold text-white">
              {rec.initials}
            </div>
            <div>
              <div className="text-sm font-bold">{rec.driver}</div>
              <div className="text-xs text-[var(--text-subtle)]">{rec.driverMeta}</div>
            </div>
          </div>
          <div className="mb-4 flex flex-wrap gap-[5px]">
            {rec.certs.map((c) => {
              const cc = certColor(c)
              return (
                <span key={c} className="rounded-full px-[9px] py-[3px] text-[11px] font-bold" style={{ background: cc.bg, color: cc.color }}>
                  {c}
                </span>
              )
            })}
          </div>

          <div className="mb-2.5 text-[11px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Specs & compliance")}</div>
          <div className="mb-4 grid grid-cols-2 gap-x-3.5 gap-y-[11px]">
            {rec.specs.map(([label, value]) => (
              <div key={label}>
                <div className="text-[10px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{label}</div>
                <div className="mt-0.5 text-[13px] font-semibold text-[var(--text-body)]">{value}</div>
              </div>
            ))}
          </div>

          <div className="mb-2.5 text-[11px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Proposed slot")}</div>
          <div className="mb-1 text-[13px] font-semibold text-[var(--text-body)]">{rec.slot}</div>
          <div className="text-[12.5px] leading-[1.55] text-[var(--text-muted)]">{rec.slotNote}</div>
        </div>

        <div className="border-t border-[var(--border-subtle)] p-4">
          <button
            onClick={onConfirm}
            className="w-full rounded-[10px] border-none bg-[var(--status-blue-dot)] py-3 text-sm font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
          >
            {t("Confirm this match")}
          </button>
        </div>
      </div>
    </>
  )
}
