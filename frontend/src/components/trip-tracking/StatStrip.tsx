import { Check, CircleCheck, Flag, Route, TriangleAlert } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"

interface StatStripProps {
  activeCount: number
  onTimeCount: number
  delayedCount: number
  openExcCount: number
  completedToday: number
}

export function StatStrip({ activeCount, onTimeCount, delayedCount, openExcCount, completedToday }: StatStripProps) {
  const { t } = useTranslation("tripTracking")
  const stats = [
    { label: "Active trips", value: activeCount, icon: Route, accent: "var(--status-blue-dot)", iconBg: "var(--status-blue-bg)", iconColor: "var(--status-blue-fg)", valueColor: "var(--text-heading)", highlight: false },
    { label: "On-time", value: onTimeCount, icon: Check, accent: "var(--status-green-dot)", iconBg: "var(--status-green-bg)", iconColor: "var(--status-green-fg)", valueColor: "var(--status-green-fg)", highlight: false },
    { label: "Delayed", value: delayedCount, icon: TriangleAlert, accent: "var(--status-red-dot)", iconBg: "var(--status-red-bg)", iconColor: "var(--status-red-fg)", valueColor: "var(--status-red-fg)", highlight: delayedCount > 0 },
    { label: "Exceptions", value: openExcCount, icon: Flag, accent: "var(--status-amber-dot)", iconBg: "var(--status-amber-bg)", iconColor: "var(--status-amber-fg)", valueColor: "var(--status-amber-fg)", highlight: openExcCount > 0 },
    { label: "Completed today", value: completedToday, icon: CircleCheck, accent: "var(--status-grey-light-dot)", iconBg: "var(--status-grey-bg)", iconColor: "var(--text-subtle)", valueColor: "var(--text-muted)", highlight: false },
  ]

  return (
    <div className="flex flex-wrap gap-3">
      {stats.map((s) => (
        <div
          key={s.label}
          className={cn("flex min-w-[130px] flex-1 basis-[150px] flex-col gap-2 rounded-xl border border-[var(--border-subtle)] p-3.5 shadow-[0_1px_2px_rgba(16,24,40,.04)]")}
          style={{ borderLeft: `3px solid ${s.accent}`, background: s.highlight ? "var(--gantt-warn-row)" : "var(--surface-card)" }}
        >
          <div className="flex items-center gap-2">
            <span className="flex size-[26px] flex-shrink-0 items-center justify-center rounded-lg" style={{ background: s.iconBg, color: s.iconColor }}>
              <s.icon className="size-3.5" strokeWidth={2.4} />
            </span>
            <span className="text-xs font-semibold text-[var(--text-muted)]">{t(s.label)}</span>
          </div>
          <div className="font-mono text-[26px] leading-none font-extrabold tracking-tight" style={{ color: s.valueColor }}>
            {s.value}
          </div>
        </div>
      ))}
    </div>
  )
}
