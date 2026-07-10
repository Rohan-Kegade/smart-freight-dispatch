import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import type { HighlightTone, SummaryAccent, SummaryCardData } from "@/types/dashboard"

const ACCENT: Record<SummaryAccent, { from: string; to: string }> = {
  blue: { from: "#2563eb", to: "#1e40af" },
  violet: { from: "#7c3aed", to: "#5b21b6" },
  amber: { from: "#d97706", to: "#92400e" },
}

const TONE: Record<HighlightTone, { fg: string; bg: string }> = {
  good: { fg: "var(--status-green-fg)", bg: "var(--status-green-bg)" },
  warning: { fg: "var(--status-amber-fg)", bg: "var(--status-amber-bg)" },
  critical: { fg: "var(--status-red-fg)", bg: "var(--status-red-bg)" },
  neutral: { fg: "var(--status-grey-fg)", bg: "var(--status-grey-bg)" },
}

interface SummaryCardProps {
  data: SummaryCardData
  to: string
  onStatClick: (label: string, count: number) => void
  footer?: ReactNode
}

export function SummaryCard({ data, to, onStatClick, footer }: SummaryCardProps) {
  const Icon = data.icon
  const accent = ACCENT[data.accent]

  return (
    <Link
      to={to}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5 shadow-[0_1px_2px_rgba(16,24,40,.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(16,24,40,.1)]">
      <div
        className="pointer-events-none absolute -top-14 -right-14 size-40 rounded-full opacity-[0.08] blur-2xl transition-opacity duration-200 group-hover:opacity-[0.14]"
        style={{ background: accent.from }}
      />

      <div className="relative flex items-center justify-between">
        <span className="text-[13px] font-bold tracking-[.05em] text-[var(--text-muted)] uppercase">
          {data.title}
        </span>
        <div
          className="flex size-8 flex-shrink-0 items-center justify-center rounded-[10px] text-white shadow-[0_6px_14px_-4px_rgba(0,0,0,.35)]"
          style={{ background: `linear-gradient(135deg, ${accent.from}, ${accent.to})` }}
        >
          <Icon className="size-4" strokeWidth={2} />
        </div>
      </div>

      <div className="relative mt-2 flex items-baseline gap-2">
        <span className="font-mono text-[1.75rem] leading-none font-bold tracking-tight">
          {data.value}
        </span>
        <span className="text-[13px] font-medium text-[var(--text-subtle)]">{data.valueLabel}</span>
      </div>

      <div className="relative mt-2.5 flex h-2 gap-0.5 overflow-hidden rounded-full bg-[var(--gantt-row-hover)]">
        {data.segments.map((seg, i) => (
          <div
            key={i}
            title={seg.label}
            style={{
              width: `${seg.pct}%`,
              background: seg.color,
              borderRadius:
                i === 0
                  ? "999px 0 0 999px"
                  : i === data.segments.length - 1
                    ? "0 999px 999px 0"
                    : undefined,
            }}
          />
        ))}
      </div>

      <div className="relative mt-2.5 grid grid-cols-3 gap-1.5 border-t border-[var(--border-subtle)] pt-2">
        {data.stats.map((stat) => (
          <button
            key={stat.label}
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onStatClick(stat.label, stat.count)
            }}
            className="flex flex-col items-start rounded-[10px] border border-transparent p-1 text-left transition-colors hover:border-[var(--border-subtle)] hover:bg-[var(--gantt-row-hover)]"
          >
            <div className="flex items-center gap-1.5">
              <span
                className="size-2 flex-shrink-0 rounded-full"
                style={{ background: stat.color }}
              />
              <span className="font-mono text-[15px] leading-none font-semibold">
                {stat.count}
              </span>
            </div>
            <span className="mt-1 text-[11px] font-medium text-[var(--text-muted)]">{stat.label}</span>
          </button>
        ))}
      </div>

      {data.highlights && (
        <div className="relative mt-3 flex flex-wrap items-center gap-2 border-t border-dashed border-[var(--border-subtle)] pt-3 text-xs">
          {data.highlights.map((h) => {
            const tone = TONE[h.tone]
            return (
              <span
                key={h.label}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-[3px] font-semibold"
                style={{ background: tone.bg, color: tone.fg }}
              >
                {h.value}
                <span className="font-medium opacity-80">{h.label}</span>
              </span>
            )
          })}
        </div>
      )}

      {footer}
    </Link>
  )
}
