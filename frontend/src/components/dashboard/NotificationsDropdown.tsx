import { Check } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { feedItemIcon, severityStyle } from "@/lib/notification-utils"
import type { NotificationItem } from "@/types/dashboard"

interface NotificationsDropdownProps {
  items: NotificationItem[]
  unreadCount: number
  isRead: (id: string) => boolean
  onItemClick: (item: NotificationItem) => void
  onMarkAllRead: () => void
  onViewAll: () => void
  onClose: () => void
}

const PREVIEW_COUNT = 6

export function NotificationsDropdown({ items, unreadCount, isRead, onItemClick, onMarkAllRead, onViewAll, onClose }: NotificationsDropdownProps) {
  const { t } = useTranslation("dashboard")
  const preview = items.slice(0, PREVIEW_COUNT)

  return (
    <>
      <div className="fixed inset-0 z-[90]" onClick={onClose} />
      <div className="absolute top-[calc(100%+10px)] right-0 z-[100] flex w-[480px] max-w-[94vw] flex-col rounded-[16px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[0_16px_40px_rgba(16,24,40,.18)]">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-5 py-4">
          <div>
            <div className="text-base font-extrabold tracking-tight">{t("Notifications")}</div>
            <div className="mt-0.5 text-[12.5px] text-[var(--text-subtle)]">{t("{{count}} unread", { count: unreadCount })}</div>
          </div>
          {unreadCount > 0 && (
            <button onClick={onMarkAllRead} className="flex-shrink-0 text-[13px] font-bold text-[var(--status-blue-fg)] hover:underline">
              {t("Mark all read")}
            </button>
          )}
        </div>

        {preview.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-[var(--status-green-bg)]">
              <Check className="size-6 text-[var(--status-green-dot)]" strokeWidth={2.2} />
            </div>
            <div className="text-sm font-bold">{t("All clear")}</div>
          </div>
        ) : (
          <div className="flex max-h-[520px] flex-col gap-1 overflow-y-auto p-2">
            {preview.map((item) => {
              const sv = severityStyle[item.severity]
              const Icon = feedItemIcon[item.type]
              const read = isRead(item.id)
              return (
                <div
                  key={item.id}
                  onClick={() => onItemClick(item)}
                  className="flex cursor-pointer items-start gap-3 rounded-[11px] p-3 hover:bg-[var(--gantt-row-hover)]"
                >
                  <div className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px]" style={{ background: sv.bg, color: sv.c }}>
                    <Icon className="size-[18px]" strokeWidth={2} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className={cn("text-[14px] leading-snug break-words", read ? "font-semibold text-[var(--text-body)]" : "font-extrabold text-[var(--text-heading)]")}>
                      {item.title}
                    </div>
                    <div className="mt-1 text-[12.5px] leading-snug break-words text-[var(--text-subtle)]">{item.sub}</div>
                  </div>
                  {!read && <span className="mt-2 size-2 flex-shrink-0 rounded-full bg-[var(--status-blue-dot)]" />}
                </div>
              )
            })}
          </div>
        )}

        <button
          onClick={onViewAll}
          className="rounded-b-[16px] border-t border-[var(--border-subtle)] py-3 text-center text-sm font-bold text-[var(--status-blue-fg)] hover:bg-[var(--surface-page)]"
        >
          {t("View all")}
        </button>
      </div>
    </>
  )
}
