import { Camera, Check, X } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { milestoneLabel, milestoneMeta, milestonesAfter } from "@/lib/trip-tracking-utils"
import type { Milestone, Trip, UpdateModalState } from "@/types/trip-tracking"

interface UpdateStatusModalProps {
  trip: Trip
  state: UpdateModalState
  onSelectTarget: (target: Milestone) => void
  onTimestampChange: (value: string) => void
  onNoteChange: (value: string) => void
  onRecipientChange: (value: string) => void
  onTogglePod: () => void
  onClose: () => void
  onSave: () => void
}

const inputClass = "w-full rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3 py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none"

export function UpdateStatusModal({
  trip,
  state,
  onSelectTarget,
  onTimestampChange,
  onNoteChange,
  onRecipientChange,
  onTogglePod,
  onClose,
  onSave,
}: UpdateStatusModalProps) {
  const { t } = useTranslation("tripTracking")
  const { t: tc } = useTranslation("common")
  const cm = milestoneMeta[trip.milestone]
  const options = milestonesAfter(trip.milestone)
  const showDelivered = state.target === "delivered"

  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[170] bg-[rgba(8,12,20,.5)] duration-150" onClick={onClose} />
      <div className="animate-in zoom-in-95 fixed top-1/2 left-1/2 z-[180] max-h-[90vh] w-[92vw] max-w-[440px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-[var(--surface-card)] p-[22px] shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
        <div className="mb-3.5 flex items-start justify-between gap-2.5">
          <div>
            <div className="text-[17px] font-extrabold tracking-tight">{t("Update trip status")}</div>
            <div className="mt-0.5 text-[12.5px] text-[var(--text-subtle)]">
              <span className="font-mono">{trip.id}</span> · {trip.client}
            </div>
          </div>
          <button onClick={onClose} className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border-none bg-[var(--surface-page)] text-[var(--text-muted)]">
            <X className="size-[18px]" strokeWidth={2} />
          </button>
        </div>

        <div className="mb-4 flex items-center gap-2.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] px-[13px] py-2.5">
          <span className="text-[11px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Current")}</span>
          <span className="rounded-full px-[11px] py-[3px] text-xs font-bold" style={{ color: cm.color, background: cm.bg }}>
            {t(milestoneLabel[trip.milestone])}
          </span>
        </div>

        <label className="mb-[7px] block text-xs font-semibold text-[var(--text-body)]">{t("Advance to")}</label>
        <div className="mb-4 flex flex-col gap-2">
          {options.map((k) => {
            const on = state.target === k
            return (
              <button
                key={k}
                onClick={() => onSelectTarget(k)}
                className={cn(
                  "flex items-center gap-2.5 rounded-[10px] border-[1.5px] px-[13px] py-[11px] text-left text-[13.5px] font-bold",
                  on ? "border-[var(--status-blue-dot)] bg-[var(--status-blue-bg)] text-[var(--status-blue-fg)]" : "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)]"
                )}
              >
                <span
                  className="flex size-[18px] flex-shrink-0 items-center justify-center rounded-full"
                  style={{ background: on ? "var(--status-blue-dot)" : "var(--surface-card)", border: on ? "none" : "2px solid var(--border-default)" }}
                >
                  {on && <Check className="size-2.5 text-white" strokeWidth={3.5} />}
                </span>
                {t(milestoneLabel[k])}
              </button>
            )
          })}
        </div>

        <label className="mb-[7px] block text-xs font-semibold text-[var(--text-body)]">{t("Timestamp")}</label>
        <input type="datetime-local" value={state.timestamp} onChange={(e) => onTimestampChange(e.target.value)} className={inputClass} />

        <label className="mt-3.5 mb-[7px] block text-xs font-semibold text-[var(--text-body)]">
          {t("Note")} <span className="text-[11px] font-medium text-[var(--text-subtle)]">{tc("optional")}</span>
        </label>
        <textarea
          value={state.note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder={t("Any comments? e.g. delay reason, contact made…")}
          className={cn(inputClass, "min-h-16 leading-[1.5]")}
        />

        {showDelivered && (
          <div className="mt-3.5 rounded-[11px] border border-[var(--status-green-bg)] bg-[var(--status-green-bg)] p-3.5">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-[var(--status-green-fg)]">
              <Check className="size-3.5" strokeWidth={2.4} />
              {t("Proof of delivery")}
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={onTogglePod}
                className={cn(
                  "inline-flex items-center gap-[7px] rounded-lg border border-dashed px-[13px] py-2.5 text-[12.5px] font-bold text-[var(--status-green-fg)]",
                  state.pod ? "border-[var(--status-green-dot)] bg-[var(--status-green-bg)]" : "border-[var(--status-green-bg)] bg-[var(--surface-card)]"
                )}
              >
                <Camera className="size-4" strokeWidth={1.9} />
                {state.pod ? t("Photo attached ✓") : t("Attach photo")}
              </button>
              <input
                value={state.recipient}
                onChange={(e) => onRecipientChange(e.target.value)}
                placeholder={t("Recipient name")}
                className={cn(inputClass, "min-w-[140px] flex-1")}
              />
            </div>
          </div>
        )}

        <div className="mt-[18px] flex gap-2.5">
          <button onClick={onClose} className="flex-1 rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] py-[11px] text-[13.5px] font-bold text-[var(--text-body)]">
            {tc("cancel")}
          </button>
          <button
            onClick={onSave}
            className="flex-[2] rounded-[10px] border-none bg-[var(--status-blue-dot)] py-[11px] text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
          >
            {t("Save update")}
          </button>
        </div>
      </div>
    </>
  )
}
