import type { ReactNode } from "react"
import type { SummaryCardData } from "@/types/dashboard"

interface SummaryCardProps {
  data: SummaryCardData
  onStatClick: (label: string, count: number) => void
  footer?: ReactNode
}

export function SummaryCard({ data, onStatClick, footer }: SummaryCardProps) {
  const Icon = data.icon

  return (
    <div className="flex flex-col rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4.5 shadow-[0_1px_2px_rgba(16,24,40,.04)]">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-bold tracking-[.05em] text-[var(--text-muted)] uppercase">
          {data.title}
        </span>
        <Icon className="size-[18px] text-[var(--text-subtle)]" strokeWidth={1.8} />
      </div>

      <div className="mt-2 flex items-baseline gap-2">
        <span className="font-mono text-4xl leading-none font-semibold tracking-tight">
          {data.value}
        </span>
        <span className="text-[13px] font-medium text-[var(--text-subtle)]">{data.valueLabel}</span>
      </div>

      <div className="mt-3.5 flex h-2 gap-0.5 overflow-hidden rounded-md">
        {data.segments.map((seg, i) => (
          <div
            key={i}
            title={seg.label}
            style={{
              width: `${seg.pct}%`,
              background: seg.color,
              borderRadius:
                i === 0
                  ? "4px 0 0 4px"
                  : i === data.segments.length - 1
                    ? "0 4px 4px 0"
                    : undefined,
            }}
          />
        ))}
      </div>

      <div className="mt-3.5 grid grid-cols-3 gap-1.5">
        {data.stats.map((stat) => (
          <button
            key={stat.label}
            onClick={() => onStatClick(stat.label, stat.count)}
            className="flex flex-col items-start rounded-[9px] border border-transparent p-2 text-left transition-colors hover:border-[var(--border-subtle)] hover:bg-[var(--gantt-row-hover)]"
          >
            <div className="flex items-center gap-1.5">
              <span
                className="size-2 flex-shrink-0 rounded-full"
                style={{ background: stat.color }}
              />
              <span className="font-mono text-[19px] leading-none font-semibold">
                {stat.count}
              </span>
            </div>
            <span className="mt-1 text-[11.5px] font-medium text-[var(--text-muted)]">{stat.label}</span>
          </button>
        ))}
      </div>

      {footer}
    </div>
  )
}
