import { Check, CircleCheck, Flag, Route, TriangleAlert } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatStripProps {
  activeCount: number
  onTimeCount: number
  delayedCount: number
  openExcCount: number
  completedToday: number
}

export function StatStrip({ activeCount, onTimeCount, delayedCount, openExcCount, completedToday }: StatStripProps) {
  const stats = [
    { label: "Active trips", value: activeCount, icon: Route, accent: "#2563eb", iconBg: "#e6effd", iconColor: "#1d4ed8", valueColor: "#14171c", highlight: false },
    { label: "On-time", value: onTimeCount, icon: Check, accent: "#16a34a", iconBg: "#e7f6ec", iconColor: "#15803d", valueColor: "#15803d", highlight: false },
    { label: "Delayed", value: delayedCount, icon: TriangleAlert, accent: "#dc2626", iconBg: "#fbe9e9", iconColor: "#c0261c", valueColor: "#c0261c", highlight: delayedCount > 0 },
    { label: "Exceptions", value: openExcCount, icon: Flag, accent: "#d97706", iconBg: "#fbf1e0", iconColor: "#b45309", valueColor: "#b45309", highlight: openExcCount > 0 },
    { label: "Completed today", value: completedToday, icon: CircleCheck, accent: "#cbd3de", iconBg: "#eef1f4", iconColor: "#8b96a5", valueColor: "#667085", highlight: false },
  ]

  return (
    <div className="flex flex-wrap gap-3">
      {stats.map((s) => (
        <div
          key={s.label}
          className={cn("flex min-w-[130px] flex-1 basis-[150px] flex-col gap-2 rounded-xl border border-[#e8ebef] p-3.5 shadow-[0_1px_2px_rgba(16,24,40,.04)]")}
          style={{ borderLeft: `3px solid ${s.accent}`, background: s.highlight ? "#fffdf8" : "#fff" }}
        >
          <div className="flex items-center gap-2">
            <span className="flex size-[26px] flex-shrink-0 items-center justify-center rounded-lg" style={{ background: s.iconBg, color: s.iconColor }}>
              <s.icon className="size-3.5" strokeWidth={2.4} />
            </span>
            <span className="text-xs font-semibold text-[#667085]">{s.label}</span>
          </div>
          <div className="font-mono text-[26px] leading-none font-extrabold tracking-tight" style={{ color: s.valueColor }}>
            {s.value}
          </div>
        </div>
      ))}
    </div>
  )
}
