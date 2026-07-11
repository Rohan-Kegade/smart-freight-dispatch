import { Check, ChevronRight } from "lucide-react"
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { feedItemIcon, severityStyle } from "@/lib/notification-utils"
import type { FeedItem } from "@/types/dashboard"

interface NeedsAttentionCardProps {
  items: FeedItem[]
  totalCount: number
  onAction: (item: FeedItem) => void
}

export function NeedsAttentionCard({ items: feedItems, totalCount, onAction }: NeedsAttentionCardProps) {
  const { t } = useTranslation("dashboard")
  return (
    <div className="flex flex-col rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4.5 shadow-[0_1px_2px_rgba(16,24,40,.04)]">
      <div className="flex items-center justify-between">
        <h2 className="m-0 text-[15px] font-bold tracking-tight">{t("Needs Attention")}</h2>
        <span className="rounded-full bg-[var(--status-red-bg)] px-2.5 py-[3px] text-[11.5px] font-bold whitespace-nowrap text-[var(--status-red-fg)]">
          {t("{{count}} open", { count: totalCount })}
        </span>
      </div>

      {feedItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-3 py-10 text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-[var(--status-green-bg)]">
            <Check className="size-6 text-[var(--status-green-dot)]" strokeWidth={2.2} />
          </div>
          <div className="text-sm font-bold">{t("All clear")}</div>
          <div className="mt-[3px] text-[12.5px] text-[var(--text-subtle)]">{t("No pending actions right now.")}</div>
        </div>
      ) : (
        <div className="mt-1 flex flex-col">
          {feedItems.map((item, i) => {
            const sv = severityStyle[item.severity]
            const Icon = feedItemIcon[item.type]
            return (
              <div
                key={i}
                onClick={() => onAction(item)}
                className="flex cursor-pointer items-start gap-2.5 rounded-[9px] p-2 hover:bg-[var(--gantt-row-hover)]"
              >
                <div
                  className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-[9px]"
                  style={{ background: sv.bg, color: sv.c }}
                >
                  <Icon className="size-3.5" strokeWidth={2} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[12.5px] leading-tight font-semibold text-[var(--text-heading)]">
                      {item.title}
                    </span>
                    <span className="flex-shrink-0 font-mono text-[10px] text-[var(--text-subtle)]">
                      {item.time}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-baseline justify-between gap-2">
                    <span className="truncate text-[11px] leading-snug text-[var(--text-subtle)]">{item.sub}</span>
                    <span className="flex-shrink-0 text-[11px] font-bold whitespace-nowrap" style={{ color: sv.c }}>
                      {item.action}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {totalCount > feedItems.length && (
        <Link
          to="/notifications"
          className="mt-1.5 inline-flex items-center justify-center gap-1 rounded-lg py-2 text-[12.5px] font-bold text-[var(--status-blue-fg)] hover:bg-[var(--gantt-row-hover)]"
        >
          {t("View all {{count}}", { count: totalCount })}
          <ChevronRight className="size-[13px]" strokeWidth={2.2} />
        </Link>
      )}
    </div>
  )
}
