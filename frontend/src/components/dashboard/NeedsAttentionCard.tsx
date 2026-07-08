import { Check, Clock, FileText, SearchX, TriangleAlert } from "lucide-react"
import { feedItems } from "@/lib/mock-data/dashboard"
import type { FeedItemType, Severity } from "@/types/dashboard"

const severityStyle: Record<Severity, { c: string; bg: string; border: string }> = {
  red: { c: "var(--status-red-fg)", bg: "var(--status-red-bg)", border: "var(--status-red-bg)" },
  amber: { c: "var(--status-amber-fg)", bg: "var(--status-amber-bg)", border: "var(--status-amber-bg)" },
}

const feedIcon: Record<FeedItemType, typeof SearchX> = {
  unmatched: SearchX,
  delay: Clock,
  doc: FileText,
  clock: TriangleAlert,
}

interface NeedsAttentionCardProps {
  onAction: (label: string, title: string) => void
}

export function NeedsAttentionCard({ onAction }: NeedsAttentionCardProps) {
  return (
    <div className="flex flex-col rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4.5 shadow-[0_1px_2px_rgba(16,24,40,.04)]">
      <div className="flex items-center justify-between">
        <h2 className="m-0 text-[15px] font-bold tracking-tight">Needs Attention</h2>
        <span className="rounded-full bg-[var(--status-red-bg)] px-2.5 py-[3px] text-[11.5px] font-bold whitespace-nowrap text-[var(--status-red-fg)]">
          {feedItems.length} open
        </span>
      </div>

      {feedItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-3 py-10 text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-[var(--status-green-bg)]">
            <Check className="size-6 text-[var(--status-green-dot)]" strokeWidth={2.2} />
          </div>
          <div className="text-sm font-bold">All clear</div>
          <div className="mt-[3px] text-[12.5px] text-[var(--text-subtle)]">No pending actions right now.</div>
        </div>
      ) : (
        <div className="mt-1.5 flex flex-col">
          {feedItems.map((item, i) => {
            const sv = severityStyle[item.severity]
            const Icon = feedIcon[item.type]
            return (
              <div
                key={i}
                className="flex items-start gap-2.5 rounded-[9px] p-2.5 hover:bg-[var(--gantt-row-hover)]"
              >
                <div
                  className="flex size-[34px] flex-shrink-0 items-center justify-center rounded-[9px]"
                  style={{ background: sv.bg, color: sv.c }}
                >
                  <Icon className="size-4" strokeWidth={2} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[13px] leading-tight font-semibold text-[var(--text-heading)]">
                      {item.title}
                    </span>
                    <span className="flex-shrink-0 font-mono text-[10.5px] text-[var(--text-subtle)]">
                      {item.time}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11.5px] leading-snug text-[var(--text-subtle)]">
                    {item.sub}
                  </div>
                  <button
                    onClick={() => onAction(item.action, item.title)}
                    className="mt-[9px] rounded-lg border px-3 py-[5px] text-xs font-bold transition-colors"
                    style={{ borderColor: sv.border, background: "var(--surface-card)", color: sv.c }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = sv.c
                      e.currentTarget.style.borderColor = sv.c
                      e.currentTarget.style.color = "#fff"
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "var(--surface-card)"
                      e.currentTarget.style.borderColor = sv.border
                      e.currentTarget.style.color = sv.c
                    }}
                  >
                    {item.action}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
