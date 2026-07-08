import { kpis } from "@/lib/mock-data/dashboard"

const deltaColor = {
  good: "var(--status-green-fg)",
  bad: "var(--status-red-dot)",
  neutral: "var(--text-subtle)",
} as const

export function KpiStrip() {
  return (
    <div className="grid grid-cols-1 gap-4.5 sm:grid-cols-3">
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="flex items-center gap-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5"
        >
          <div
            className="flex size-[38px] flex-shrink-0 items-center justify-center rounded-[10px]"
            style={{ background: kpi.bg, color: kpi.color }}
          >
            <span className="size-2 rounded-full" style={{ background: "currentColor" }} />
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-[22px] leading-none font-semibold tracking-tight">
                {kpi.value}
              </span>
              <span
                className="text-[11.5px] font-bold"
                style={{ color: deltaColor[kpi.deltaTone] }}
              >
                {kpi.delta}
              </span>
            </div>
            <div className="mt-1 text-[11.5px] text-[var(--text-subtle)]">{kpi.label}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
