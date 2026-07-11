import { Menu, Plus, Printer } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import type { DriverRangeMode } from "@/types/driver-schedule"

interface DriverScheduleTopBarProps {
  windowLabel: string
  mode: DriverRangeMode
  onModeChange: (mode: DriverRangeMode) => void
  onToggleNav: () => void
  onExport: () => void
  onNewRequest: () => void
}

export function DriverScheduleTopBar({ windowLabel, mode, onModeChange, onToggleNav, onExport, onNewRequest }: DriverScheduleTopBarProps) {
  const { t } = useTranslation("drivers")
  const rangeDefs: { v: DriverRangeMode; l: string }[] = [
    { v: "today", l: t("Today") },
    { v: "week", l: t("This Week") },
    { v: "custom", l: t("Custom") },
  ]
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between gap-3.5 border-b border-[var(--border-subtle)] bg-[var(--surface-page)]/[.92] px-4 py-3 backdrop-blur-md sm:px-6 sm:py-3">
      <div className="flex min-w-0 items-center gap-3.5">
        <button
          onClick={onToggleNav}
          className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)] sm:hidden"
        >
          <Menu className="size-5" strokeWidth={2} />
        </button>
        <div className="min-w-0">
          <h1 className="m-0 text-xl leading-tight font-extrabold tracking-tight">{t("Driver Schedule")}</h1>
          <div className="mt-[3px] hidden text-[12.5px] font-medium text-[var(--text-subtle)] sm:block">
            {t("Gantt view")} · <span className="font-mono font-semibold text-[var(--text-body)]">{windowLabel}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-shrink-0 items-center gap-2.5">
        <div className="hidden gap-0.5 rounded-[10px] bg-[var(--border-subtle)] p-[3px] min-[760px]:inline-flex">
          {rangeDefs.map((r) => (
            <button
              key={r.v}
              onClick={() => onModeChange(r.v)}
              className={cn(
                "rounded-[7px] px-3 py-1.5 text-[12.5px] font-bold whitespace-nowrap",
                mode === r.v ? "bg-[var(--surface-card)] text-[var(--text-heading)] shadow-[0_1px_2px_rgba(16,24,40,.12)]" : "bg-transparent text-[var(--text-subtle)]"
              )}
            >
              {r.l}
            </button>
          ))}
        </div>
        <button
          onClick={onExport}
          title={t("Export / print")}
          className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:border-[var(--border-default)] hover:bg-[var(--surface-page)]"
        >
          <Printer className="size-[18px]" strokeWidth={1.8} />
        </button>
        <Button
          onClick={onNewRequest}
          className="gap-1.5 rounded-[10px] bg-[var(--status-blue-dot)] px-2.5 text-sm font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:bg-[var(--status-blue-dot)] hover:brightness-110 sm:px-4"
        >
          <Plus className="size-[17px]" strokeWidth={2.4} />
          <span className="hidden min-[900px]:inline">{t("New Request")}</span>
        </Button>
      </div>
    </header>
  )
}
