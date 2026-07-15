import { Menu, RotateCw } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Sidebar } from "@/components/shell/Sidebar"
import { Toast } from "@/components/shell/Toast"
import { NotificationFilterRow } from "@/components/notifications/NotificationFilterRow"
import { NotificationsList } from "@/components/notifications/NotificationsList"
import { useMobileNav } from "@/hooks/useMobileNav"
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse"
import { useToast } from "@/hooks/useToast"
import { useNotifications } from "@/hooks/useNotifications"
import { resolveNotificationRoute } from "@/lib/notification-utils"
import type { NotificationItem } from "@/types/dashboard"

export function Notifications() {
  const { t } = useTranslation("notificationsPage")
  const { t: tDashboard } = useTranslation("dashboard")
  const { t: tc } = useTranslation("common")
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const { toast, showToast } = useToast()
  const navigate = useNavigate()
  const ntf = useNotifications()

  function onItemClick(item: NotificationItem) {
    ntf.markRead(item.id)
    const route = resolveNotificationRoute(item)
    if (route) navigate(route.path, { state: route.state })
    else showToast(`✓ ${tDashboard(item.action)} — ${item.title}`)
  }

  return (
    <div className="relative flex min-h-screen bg-[var(--surface-page)]">
      <Sidebar
        navOpen={navOpen}
        onClose={closeNav}
        onPlaceholderClick={() => showToast(t("▸ Navigating…"))}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex items-center justify-between gap-3.5 border-b border-[var(--border-subtle)] bg-[var(--surface-page)]/90 px-4 py-3 backdrop-blur-md sm:px-[26px] sm:py-3.5">
          <div className="flex min-w-0 items-center gap-3.5">
            <button
              onClick={toggleNav}
              className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)] sm:hidden"
            >
              <Menu className="size-5" strokeWidth={2} />
            </button>
            <div className="min-w-0">
              <h1 className="m-0 text-xl leading-tight font-extrabold tracking-tight">{t("Notifications")}</h1>
              <div className="mt-[3px] text-[12.5px] font-medium text-[var(--text-subtle)]">{t("{{count}} unread", { count: ntf.unreadCount })}</div>
            </div>
          </div>
          <div className="flex flex-shrink-0 items-center gap-2.5">
            <button
              onClick={ntf.reload}
              disabled={ntf.loading}
              title={tc("refresh")}
              className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:border-[var(--border-default)] hover:bg-[var(--surface-page)] disabled:opacity-60"
            >
              <RotateCw className={ntf.loading ? "size-4 animate-spin" : "size-4"} strokeWidth={2} />
            </button>
            <button
              onClick={ntf.markAllRead}
              className="flex-shrink-0 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-2 text-[13px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
            >
              {t("Mark all read")}
            </button>
          </div>
        </header>

        <div className="flex w-full flex-col gap-4 p-3.5 pb-[30px] sm:px-6 sm:py-[18px] sm:pb-9">
          <NotificationFilterRow
            readFilter={ntf.readFilter}
            onReadFilter={ntf.setReadFilter}
            fSeverity={ntf.fSeverity}
            onFSeverity={ntf.setFSeverity}
            fType={ntf.fType}
            onFType={ntf.setFType}
          />

          {ntf.loading ? (
            <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[13px] text-[var(--text-subtle)]">
              {t("Loading notifications…")}
            </div>
          ) : ntf.error ? (
            <div className="rounded-[14px] border border-[var(--status-red-bg)] bg-[var(--status-red-bg)] p-12 text-center text-[13px] text-[var(--status-red-fg)]">{ntf.error}</div>
          ) : (
            <NotificationsList items={ntf.visibleItems} isRead={ntf.isRead} onItemClick={onItemClick} />
          )}
        </div>
      </main>

      <Toast message={toast} />
    </div>
  )
}
