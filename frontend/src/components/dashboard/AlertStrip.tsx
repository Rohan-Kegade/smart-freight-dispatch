import { ChevronRight, TriangleAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import { alerts } from "@/lib/mock-data/dashboard"

interface AlertStripProps {
  onAlertClick: (text: string) => void
}

export function AlertStrip({ onAlertClick }: AlertStripProps) {
  return (
    <div className="-m-0.5 flex items-center gap-2.5 overflow-x-auto p-0.5 pb-1.5">
      <div className="flex flex-shrink-0 items-center gap-1.5 pr-1 text-xs font-semibold tracking-[.04em] text-[var(--text-subtle)] uppercase">
        <TriangleAlert className="size-[15px] text-[var(--status-red-dot)]" strokeWidth={2} />
        Alerts
      </div>
      {alerts.map((alert, i) => {
        const red = alert.severity === "red"
        return (
          <button
            key={i}
            onClick={() => onAlertClick(alert.text)}
            className={cn(
              "flex flex-shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-[12.5px] font-semibold whitespace-nowrap transition-colors",
              red
                ? "border-[var(--status-red-bg)] bg-[var(--status-red-bg)] text-[var(--status-red-fg)] hover:bg-[var(--status-red-bg)]"
                : "border-[var(--status-amber-bg)] bg-[var(--status-amber-bg)] text-[var(--status-amber-fg)] hover:bg-[var(--status-amber-bg)]"
            )}
          >
            <span
              className="size-[7px] flex-shrink-0 rounded-full"
              style={{ background: red ? "var(--status-red-dot)" : "var(--status-amber-dot)" }}
            />
            <span>{alert.text}</span>
            <ChevronRight className="size-[13px] opacity-55" strokeWidth={2} />
          </button>
        )
      })}
    </div>
  )
}
