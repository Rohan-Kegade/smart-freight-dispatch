import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import type { TrackingTab } from "@/types/trip-tracking"

interface TabRowProps {
  tab: TrackingTab
  onTabChange: (tab: TrackingTab) => void
  activeCount: number
  openExcCount: number
}

export function TabRow({ tab, onTabChange, activeCount, openExcCount }: TabRowProps) {
  const { t } = useTranslation("tripTracking")
  const tabBtn = (on: boolean) =>
    cn(
      "inline-flex items-center gap-1.5 rounded-[9px] px-4 py-2.5 text-[13.5px] font-bold whitespace-nowrap",
      on ? "bg-[var(--surface-card)] text-[var(--text-heading)] shadow-[0_1px_3px_rgba(16,24,40,.12)]" : "bg-transparent text-[var(--text-subtle)]"
    )
  const badge = (on: boolean, urgent: boolean) =>
    cn(
      "min-w-5 rounded-full px-[7px] py-px text-center text-[11px] font-bold text-white",
      urgent ? "bg-[var(--status-red-dot)]" : on ? "bg-[var(--status-blue-dot)]" : "bg-[var(--text-subtle)]"
    )

  return (
    <div className="flex">
      <div className="inline-flex gap-1 rounded-xl bg-[var(--border-subtle)] p-1">
        <button onClick={() => onTabChange("active")} className={tabBtn(tab === "active")}>
          {t("Active Trips")} <span className={badge(tab === "active", false)}>{activeCount}</span>
        </button>
        <button onClick={() => onTabChange("exceptions")} className={tabBtn(tab === "exceptions")}>
          {t("Exceptions")} <span className={badge(tab === "exceptions", openExcCount > 0)}>{openExcCount}</span>
        </button>
      </div>
    </div>
  )
}
