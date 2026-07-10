import { Link } from "react-router-dom"
import type { KpiItem } from "@/types/dashboard"

const deltaColor = {
  good: "var(--status-green-fg)",
  bad: "var(--status-red-dot)",
  neutral: "var(--text-subtle)",
} as const

const SPARK_W = 64
const SPARK_H = 24
const SPARK_PAD = 3

function Sparkline({ points, color }: { points: number[]; color: string }) {
  const min = Math.min(...points)
  const max = Math.max(...points)
  const range = max - min || 1
  const stepX = (SPARK_W - SPARK_PAD * 2) / (points.length - 1)
  const coords = points.map((p, i) => {
    const x = SPARK_PAD + i * stepX
    const y = SPARK_H - SPARK_PAD - ((p - min) / range) * (SPARK_H - SPARK_PAD * 2)
    return [x, y] as const
  })
  const d = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ")
  const [lastX, lastY] = coords[coords.length - 1]

  return (
    <svg width={SPARK_W} height={SPARK_H} viewBox={`0 0 ${SPARK_W} ${SPARK_H}`} className="ml-auto flex-shrink-0">
      <path d={d} fill="none" stroke="var(--text-subtle)" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" opacity={0.55} />
      <circle cx={lastX} cy={lastY} r={2.5} fill={color} stroke="var(--surface-card)" strokeWidth={1.5} />
    </svg>
  )
}

interface KpiStripProps {
  items: KpiItem[]
}

export function KpiStrip({ items: kpis }: KpiStripProps) {
  return (
    <div className="grid grid-cols-1 gap-4.5 sm:grid-cols-3">
      {kpis.map((kpi) => {
        const Icon = kpi.icon
        return (
          <Link
            key={kpi.label}
            to={kpi.to}
            className="group relative flex items-center gap-3.5 overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-[0_1px_2px_rgba(16,24,40,.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(16,24,40,.1)]"
          >
            <div
              className="pointer-events-none absolute -top-14 -right-14 size-40 rounded-full opacity-[0.08] blur-2xl transition-opacity duration-200 group-hover:opacity-[0.14]"
              style={{ background: kpi.color }}
            />
            <div
              className="relative flex size-[38px] flex-shrink-0 items-center justify-center rounded-[10px]"
              style={{ background: kpi.bg, color: kpi.color }}
            >
              <Icon className="size-[19px]" strokeWidth={2} />
            </div>
            <div className="relative min-w-0">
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
              <div className="mt-1 text-[11.5px] whitespace-nowrap text-[var(--text-subtle)]">{kpi.label}</div>
            </div>
            <div className="relative ml-auto flex-shrink-0">
              <Sparkline points={kpi.trend} color={kpi.color} />
            </div>
          </Link>
        )
      })}
    </div>
  )
}
