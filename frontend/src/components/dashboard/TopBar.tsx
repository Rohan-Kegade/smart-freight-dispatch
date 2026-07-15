import { useEffect, useState } from "react"
import { Bell, Menu, Plus, RotateCw } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { NotificationsDropdown } from "@/components/dashboard/NotificationsDropdown"
import type { NotificationItem } from "@/types/dashboard"

interface TopBarProps {
  onToggleNav: () => void
  onNewRequest: () => void
  notifications: NotificationItem[]
  unreadCount: number
  isNotificationRead: (id: string) => boolean
  onNotificationClick: (item: NotificationItem) => void
  onMarkAllNotificationsRead: () => void
  onViewAllNotifications: () => void
  loading: boolean
  onRefresh: () => void
}

export function TopBar({
  onToggleNav,
  onNewRequest,
  notifications,
  unreadCount,
  isNotificationRead,
  onNotificationClick,
  onMarkAllNotificationsRead,
  onViewAllNotifications,
  loading,
  onRefresh,
}: TopBarProps) {
  const { t } = useTranslation("dashboard")
  const { t: tc } = useTranslation("common")
  const [now, setNow] = useState(() => new Date())
  const [notifOpen, setNotifOpen] = useState(false)

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(id)
  }, [])

  const dateStr = now.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
  const timeStr = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between gap-3.5 border-b border-[var(--border-subtle)] bg-[var(--surface-page)]/90 px-4 py-3 backdrop-blur-md sm:px-[26px] sm:py-3.5">
      <div className="flex min-w-0 items-center gap-3.5">
        <button
          onClick={onToggleNav}
          className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)] sm:hidden"
        >
          <Menu className="size-5" strokeWidth={2} />
        </button>
        <div className="min-w-0">
          <h1 className="m-0 text-xl leading-tight font-extrabold tracking-tight">{t("Dashboard")}</h1>
          <div className="mt-[3px] hidden items-center gap-2 text-[12.5px] font-medium text-[var(--text-subtle)] sm:flex">
            <span>{dateStr}</span>
            <span className="text-[var(--status-grey-light-dot)]">·</span>
            <span className="font-mono font-semibold text-[var(--text-body)]">{timeStr}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-shrink-0 items-center gap-2.5">
        <button
          onClick={onRefresh}
          disabled={loading}
          title={tc("refresh")}
          className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:border-[var(--border-default)] hover:bg-[var(--surface-page)] disabled:opacity-60"
        >
          <RotateCw className={loading ? "size-4 animate-spin" : "size-4"} strokeWidth={2} />
        </button>
        <div className="relative">
          <button
            onClick={() => setNotifOpen((v) => !v)}
            className="relative flex size-10 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:border-[var(--border-default)] hover:bg-[var(--surface-page)]"
          >
            <Bell className="size-[19px]" strokeWidth={1.8} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-[var(--border-subtle)] bg-[var(--status-red-dot)] px-1 text-[10.5px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>
          {notifOpen && (
            <NotificationsDropdown
              items={notifications}
              unreadCount={unreadCount}
              isRead={isNotificationRead}
              onItemClick={(item) => {
                setNotifOpen(false)
                onNotificationClick(item)
              }}
              onMarkAllRead={onMarkAllNotificationsRead}
              onViewAll={() => {
                setNotifOpen(false)
                onViewAllNotifications()
              }}
              onClose={() => setNotifOpen(false)}
            />
          )}
        </div>
        <Button
          onClick={onNewRequest}
          className="gap-1.5 rounded-[10px] bg-[var(--status-blue-dot)] px-2.5 text-sm font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:bg-[var(--status-blue-dot)] hover:brightness-110 sm:px-4"
        >
          <Plus className="size-[17px]" strokeWidth={2.4} />
          <span className="hidden sm:inline">{t("New Request")}</span>
        </Button>
      </div>
    </header>
  )
}
