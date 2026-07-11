import { ChevronDown, X } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import type { ExceptionSeverity, ExceptionType, FlagModalState, Trip } from "@/types/trip-tracking"

interface FlagIssueModalProps {
  trip: Trip
  state: FlagModalState
  onTypeChange: (type: ExceptionType) => void
  onSeverityChange: (sev: ExceptionSeverity) => void
  onDescChange: (value: string) => void
  onClose: () => void
  onCreate: () => void
}

const inputClass = "w-full rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3 py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none"

export function FlagIssueModal({ trip, state, onTypeChange, onSeverityChange, onDescChange, onClose, onCreate }: FlagIssueModalProps) {
  const { t } = useTranslation("tripTracking")
  const { t: tc } = useTranslation("common")
  const sevBtn = (k: ExceptionSeverity, on: boolean) =>
    cn(
      "flex-1 rounded-[10px] border-[1.5px] px-2.5 py-2.5 text-[13px] font-bold",
      on
        ? k === "critical"
          ? "border-[var(--status-red-dot)] bg-[var(--status-red-bg)] text-[var(--status-red-fg)]"
          : "border-[var(--status-amber-dot)] bg-[var(--status-amber-bg)] text-[var(--status-amber-fg)]"
        : "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-muted)]"
    )

  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[170] bg-[rgba(8,12,20,.5)] duration-150" onClick={onClose} />
      <div className="animate-in zoom-in-95 fixed top-1/2 left-1/2 z-[180] max-h-[90vh] w-[92vw] max-w-[440px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-[var(--surface-card)] p-[22px] shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
        <div className="mb-3.5 flex items-start justify-between gap-2.5">
          <div>
            <div className="text-[17px] font-extrabold tracking-tight">{t("Flag an issue")}</div>
            <div className="mt-0.5 text-[12.5px] text-[var(--text-subtle)]">
              <span className="font-mono">{trip.id}</span> · {trip.client}
            </div>
          </div>
          <button onClick={onClose} className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border-none bg-[var(--surface-page)] text-[var(--text-muted)]">
            <X className="size-[18px]" strokeWidth={2} />
          </button>
        </div>

        <label className="mb-[7px] block text-xs font-semibold text-[var(--text-body)]">{t("Exception type")}</label>
        <div className="relative mb-3.5">
          <select
            value={state.type}
            onChange={(e) => onTypeChange(e.target.value as ExceptionType)}
            className={cn(inputClass, "cursor-pointer appearance-none pr-[34px]")}
          >
            <option value="delay">{t("Delay")}</option>
            <option value="breakdown">{t("Breakdown")}</option>
            <option value="unresponsive">{t("Unresponsive driver")}</option>
            <option value="deviation">{t("Route Deviation")}</option>
            <option value="complaint">{t("Client Complaint")}</option>
            <option value="other">{t("Other")}</option>
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-[var(--text-subtle)]" strokeWidth={2.2} />
        </div>

        <label className="mb-[7px] block text-xs font-semibold text-[var(--text-body)]">{t("Severity")}</label>
        <div className="mb-3.5 flex gap-2">
          <button onClick={() => onSeverityChange("warning")} className={sevBtn("warning", state.sev === "warning")}>
            {t("Warning")}
          </button>
          <button onClick={() => onSeverityChange("critical")} className={sevBtn("critical", state.sev === "critical")}>
            {t("Critical")}
          </button>
        </div>

        <label className="mb-[7px] block text-xs font-semibold text-[var(--text-body)]">{t("Description")}</label>
        <textarea
          value={state.desc}
          onChange={(e) => onDescChange(e.target.value)}
          placeholder={t("Describe the issue — what happened, where, expected impact…")}
          className={cn(inputClass, "min-h-16 leading-[1.5]")}
        />

        <div className="mt-[18px] flex gap-2.5">
          <button onClick={onClose} className="flex-1 rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] py-[11px] text-[13.5px] font-bold text-[var(--text-body)]">
            {tc("cancel")}
          </button>
          <button
            onClick={onCreate}
            className="flex-[2] rounded-[10px] border-none bg-[var(--status-red-dot)] py-[11px] text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(220,38,38,.3)] hover:brightness-110"
          >
            {t("Create exception")}
          </button>
        </div>
      </div>
    </>
  )
}
