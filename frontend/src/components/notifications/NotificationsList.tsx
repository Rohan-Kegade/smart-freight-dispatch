import { Check } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { feedItemIcon, severityStyle } from "@/lib/notification-utils"
import type { NotificationItem } from "@/types/dashboard"

interface NotificationsListProps {
  items: NotificationItem[]
  isRead: (id: string) => boolean
  onItemClick: (item: NotificationItem) => void
}

export function NotificationsList({ items, isRead, onItemClick }: NotificationsListProps) {
  const { t } = useTranslation("notificationsPage")
  // action comes from the backend as one of a small fixed set of English labels
  // ("View" / "Renew" / "Assign now" / "Reassign") that already exist as identity keys
  // in the dashboard namespace (the Dashboard's Needs Attention card shares this exact copy).
  const { t: tDashboard } = useTranslation("dashboard")
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-16 text-center">
        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-[var(--status-green-bg)]">
          <Check className="size-6 text-[var(--status-green-dot)]" strokeWidth={2.2} />
        </div>
        <div className="text-sm font-bold">{t("All clear")}</div>
        <div className="mt-[3px] text-[12.5px] text-[var(--text-subtle)]">{t("Nothing matches these filters.")}</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {items.map((item) => {
        const sv = severityStyle[item.severity]
        const Icon = feedItemIcon[item.type]
        const read = isRead(item.id)
        return (
          <div
            key={item.id}
            onClick={() => onItemClick(item)}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-[14px] border p-3.75",
              read ? "border-[var(--border-subtle)] bg-[var(--surface-page)]" : "border-[var(--border-default)] bg-[var(--surface-card)] shadow-[0_1px_3px_rgba(16,24,40,.05)]"
            )}
          >
            <div className="flex size-9.5 flex-shrink-0 items-center justify-center rounded-[10px]" style={{ background: sv.bg, color: sv.c }}>
              <Icon className="size-4.5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className={cn("text-[13.5px] leading-tight", read ? "font-semibold text-[var(--text-body)]" : "font-extrabold text-[var(--text-heading)]")}>
                  {item.title}
                </span>
                <span className="flex-shrink-0 font-mono text-[10.5px] text-[var(--text-subtle)]">{item.time}</span>
              </div>
              <div className="mt-0.5 text-[12px] leading-snug text-[var(--text-subtle)]">{item.sub}</div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onItemClick(item)
              }}
              className="flex-shrink-0 self-center rounded-lg border px-3 py-[5px] text-xs font-bold whitespace-nowrap"
              style={{ borderColor: sv.border, background: "var(--surface-card)", color: sv.c }}
            >
              {tDashboard(item.action)}
            </button>
            {!read && <span className="mt-1.5 size-2.25 flex-shrink-0 rounded-full bg-[var(--status-blue-dot)]" />}
          </div>
        )
      })}
    </div>
  )
}
