import type { CSSProperties } from "react"
import { RotateCw } from "lucide-react"
import { useTranslation } from "react-i18next"
import type { UseDriverSchedule } from "@/hooks/useDriverSchedule"

interface DriverSummaryLegendBarProps {
  summary: UseDriverSchedule["summary"]
}

const legend: { label: string; swatch: CSSProperties; icon?: boolean }[] = [
  { label: "Idle / available", swatch: { background: "var(--gantt-idle-bg)", border: "1px dashed var(--gantt-idle-border)" } },
  { label: "Scheduled", swatch: { background: "var(--gantt-block-scheduled-bg)" } },
  { label: "On-Duty (progress fill)", swatch: { background: "linear-gradient(90deg,var(--gantt-block-progress-fill) 45%,var(--gantt-block-onduty-bg) 45%)" } },
  { label: "Recurring", swatch: { background: "var(--gantt-block-scheduled-bg)" }, icon: true },
  { label: "On-Leave", swatch: { background: "var(--gantt-block-leave-bg)", border: "1px dashed var(--status-grey-light-dot)" } },
  { label: "Rest Period", swatch: { background: "repeating-linear-gradient(45deg,var(--gantt-block-rest-a),var(--gantt-block-rest-a) 4px,var(--gantt-block-rest-b) 4px,var(--gantt-block-rest-b) 8px)" } },
  { label: "Delayed", swatch: { background: "var(--gantt-block-scheduled-bg)", borderLeft: "4px solid var(--status-red-dot)", boxShadow: "inset 0 0 0 1.5px var(--status-red-dot)" } },
  { label: "Completed", swatch: { background: "var(--gantt-block-completed-bg)" } },
  { label: "Nearing duty-hour limit", swatch: { background: "var(--gantt-warn-row)", border: "1px solid var(--status-amber-bg)" } },
]

const summaryColors: Record<string, string> = {
  "Idle now": "var(--status-green-dot)",
  "On-Duty now": "var(--status-blue-deep-fg)",
  "Scheduled (24h)": "var(--status-blue-dot)",
  "On-Leave": "var(--text-muted)",
  "Near duty limit": "var(--status-amber-fg)",
}

export function DriverSummaryLegendBar({ summary }: DriverSummaryLegendBarProps) {
  const { t } = useTranslation("drivers")
  const items: { value: string; label: string }[] = [
    { value: String(summary.driversShown), label: "Drivers shown" },
    { value: String(summary.idleNow), label: "Idle now" },
    { value: String(summary.onDutyNow), label: "On-Duty now" },
    { value: String(summary.scheduledUpcoming), label: "Scheduled (24h)" },
    { value: String(summary.onLeave), label: "On-Leave" },
    { value: String(summary.nearLimit), label: "Near duty limit" },
  ]

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3">
      <div className="flex flex-wrap items-center gap-3.5">
        <span className="text-[10.5px] font-bold tracking-[.06em] text-[var(--text-subtle)] uppercase">{t("Legend")}</span>
        {legend.map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <span className="relative flex h-[13px] w-[22px] flex-shrink-0 items-center justify-end rounded pr-0.5" style={l.swatch}>
              {l.icon && <RotateCw className="size-[9px] text-white" strokeWidth={2.8} />}
            </span>
            <span className="text-[11.5px] font-semibold whitespace-nowrap text-[var(--text-muted)]">{t(l.label)}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-4 border-t border-[var(--border-subtle)] pt-3">
        {items.map((s, i) => (
          <div key={s.label} className={`flex flex-col items-start gap-px ${i > 0 ? "border-l border-[var(--border-subtle)] pl-4" : ""}`}>
            <span className="font-mono text-[19px] leading-none font-semibold" style={{ color: summaryColors[s.label] }}>
              {s.value}
            </span>
            <span className="text-[11px] font-semibold whitespace-nowrap text-[var(--text-subtle)]">{t(s.label)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
