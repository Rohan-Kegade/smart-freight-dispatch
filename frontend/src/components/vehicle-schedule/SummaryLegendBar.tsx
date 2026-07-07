import type { CSSProperties } from "react"
import { RotateCw } from "lucide-react"
import type { UseVehicleSchedule } from "@/hooks/useVehicleSchedule"

interface SummaryLegendBarProps {
  summary: UseVehicleSchedule["summary"]
}

const legend: { label: string; swatch: CSSProperties; icon?: boolean }[] = [
  { label: "Idle / available", swatch: { background: "#eef8f1", border: "1px dashed #c7e6d2" } },
  { label: "Scheduled", swatch: { background: "#4785e8" } },
  { label: "In-transit", swatch: { background: "linear-gradient(90deg,#152a68 45%,#22409a 45%)" } },
  { label: "Recurring", swatch: { background: "#4785e8" }, icon: true },
  { label: "Maintenance", swatch: { background: "repeating-linear-gradient(45deg,#f3e2c0,#f3e2c0 4px,#e7ce9a 4px,#e7ce9a 8px)" } },
  { label: "Delayed", swatch: { background: "#4785e8", borderLeft: "4px solid #dc2626", boxShadow: "inset 0 0 0 1.5px #dc2626" } },
  { label: "Completed", swatch: { background: "#d3dae3" } },
]

const summaryColors: Record<string, string> = {
  "Idle now": "#16a34a",
  "In-transit now": "#1e3a8a",
  "Scheduled ahead": "#2563eb",
  Utilization: "#6d28d9",
}

export function SummaryLegendBar({ summary }: SummaryLegendBarProps) {
  const items: { value: string; label: string }[] = [
    { value: String(summary.vehiclesShown), label: "Vehicles shown" },
    { value: String(summary.idleNow), label: "Idle now" },
    { value: String(summary.transitNow), label: "In-transit now" },
    { value: String(summary.upcoming), label: "Scheduled ahead" },
    { value: `${summary.utilization}%`, label: "Utilization" },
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
      <div className="flex items-center gap-4">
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
