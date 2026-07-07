import { ChevronRight, TriangleAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import { alerts } from "@/lib/mock-data/dashboard"

interface AlertStripProps {
  onAlertClick: (text: string) => void
}

export function AlertStrip({ onAlertClick }: AlertStripProps) {
  return (
    <div className="-m-0.5 flex items-center gap-2.5 overflow-x-auto p-0.5 pb-1.5">
      <div className="flex flex-shrink-0 items-center gap-1.5 pr-1 text-xs font-semibold tracking-[.04em] text-[#98a2b3] uppercase">
        <TriangleAlert className="size-[15px] text-[#dc2626]" strokeWidth={2} />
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
                ? "border-[#f3c9c9] bg-[#fbe9e9] text-[#a52018] hover:bg-[#f8dede]"
                : "border-[#f0d9ab] bg-[#fdf4e3] text-[#8a5a08] hover:bg-[#fbecd0]"
            )}
          >
            <span
              className="size-[7px] flex-shrink-0 rounded-full"
              style={{ background: red ? "#dc2626" : "#d97706" }}
            />
            <span>{alert.text}</span>
            <ChevronRight className="size-[13px] opacity-55" strokeWidth={2} />
          </button>
        )
      })}
    </div>
  )
}
