import type { CSSProperties } from "react"
import { RotateCw } from "lucide-react"
import type { UseDriverSchedule } from "@/hooks/useDriverSchedule"

interface DriverSummaryLegendBarProps {
  summary: UseDriverSchedule["summary"]
}

const legend: { label: string; swatch: CSSProperties; icon?: boolean }[] = [
  { label: "Idle / available", swatch: { background: "#eef8f1", border: "1px dashed #c7e6d2" } },
  { label: "Scheduled", swatch: { background: "#4785e8" } },
  { label: "On-Duty (progress fill)", swatch: { background: "linear-gradient(90deg,#152a68 45%,#22409a 45%)" } },
  { label: "Recurring", swatch: { background: "#4785e8" }, icon: true },
  { label: "On-Leave", swatch: { background: "#e9edf2", border: "1px dashed #c3cad4" } },
  { label: "Rest Period", swatch: { background: "repeating-linear-gradient(45deg,#f3e2c0,#f3e2c0 4px,#e7ce9a 4px,#e7ce9a 8px)" } },
  { label: "Delayed", swatch: { background: "#4785e8", borderLeft: "4px solid #dc2626", boxShadow: "inset 0 0 0 1.5px #dc2626" } },
  { label: "Completed", swatch: { background: "#d3dae3" } },
  { label: "Nearing duty-hour limit", swatch: { background: "#fffaf0", border: "1px solid #f2d9b8" } },
]

const summaryColors: Record<string, string> = {
  "Idle now": "#16a34a",
  "On-Duty now": "#1e3a8a",
  "Scheduled (24h)": "#2563eb",
  "On-Leave": "#667085",
  "Near duty limit": "#b45309",
}

export function DriverSummaryLegendBar({ summary }: DriverSummaryLegendBarProps) {
  const items: { value: string; label: string }[] = [
    { value: String(summary.driversShown), label: "Drivers shown" },
    { value: String(summary.idleNow), label: "Idle now" },
    { value: String(summary.onDutyNow), label: "On-Duty now" },
    { value: String(summary.scheduledUpcoming), label: "Scheduled (24h)" },
    { value: String(summary.onLeave), label: "On-Leave" },
    { value: String(summary.nearLimit), label: "Near duty limit" },
  ]

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e8ebef] bg-white px-4 py-3">
      <div className="flex flex-wrap items-center gap-3.5">
        <span className="text-[10.5px] font-bold tracking-[.06em] text-[#98a2b3] uppercase">Legend</span>
        {legend.map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <span className="relative flex h-[13px] w-[22px] flex-shrink-0 items-center justify-end rounded pr-0.5" style={l.swatch}>
              {l.icon && <RotateCw className="size-[9px] text-white" strokeWidth={2.8} />}
            </span>
            <span className="text-[11.5px] font-semibold whitespace-nowrap text-[#667085]">{l.label}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {items.map((s, i) => (
          <div key={s.label} className={`flex flex-col items-end gap-px ${i > 0 ? "border-l border-[#eef1f4] pl-4" : ""}`}>
            <span className="font-mono text-[19px] leading-none font-semibold" style={{ color: summaryColors[s.label] }}>
              {s.value}
            </span>
            <span className="text-[11px] font-semibold whitespace-nowrap text-[#98a2b3]">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
