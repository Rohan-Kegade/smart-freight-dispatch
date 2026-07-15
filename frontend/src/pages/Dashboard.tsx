import { useLocation, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Sidebar } from "@/components/shell/Sidebar"
import { Toast } from "@/components/shell/Toast"
import { TopBar } from "@/components/dashboard/TopBar"
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner"
import { SummaryCard } from "@/components/dashboard/SummaryCard"
import { RequestsFooter } from "@/components/dashboard/RequestsFooter"
import { TripTrackingCard } from "@/components/dashboard/TripTrackingCard"
import { NeedsAttentionCard } from "@/components/dashboard/NeedsAttentionCard"
import { KpiStrip } from "@/components/dashboard/KpiStrip"
import { useMobileNav } from "@/hooks/useMobileNav"
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse"
import { useToast } from "@/hooks/useToast"
import { useAuth } from "@/context/AuthContext"
import { useDashboardSummary } from "@/hooks/useDashboardSummary"
import { useNotifications } from "@/hooks/useNotifications"
import { resolveNotificationRoute } from "@/lib/notification-utils"
import type { FeedItem, NotificationItem } from "@/types/dashboard"

export function Dashboard() {
  const { t } = useTranslation("dashboard")
  const { t: tc } = useTranslation("common")
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const { toast, showToast } = useToast()
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const justSignedUp = !!(location.state as { justSignedUp?: boolean } | null)?.justSignedUp
  const summary = useDashboardSummary()
  const ntf = useNotifications()

  function handleNeedsAttentionAction(item: FeedItem) {
    const route = resolveNotificationRoute(item)
    if (route) navigate(route.path, { state: route.state })
    else showToast(`✓ ${item.action} — ${item.title}`)
  }

  function handleNotificationClick(item: NotificationItem) {
    ntf.markRead(item.id)
    const route = resolveNotificationRoute(item)
    if (route) navigate(route.path, { state: route.state })
    else showToast(`✓ ${item.action} — ${item.title}`)
  }

  function handleRefresh() {
    void summary.reload()
    void ntf.reload()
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
        <TopBar
          onToggleNav={toggleNav}
          onNewRequest={() => showToast(t("＋ Opening New Request form…"))}
          notifications={ntf.items}
          unreadCount={ntf.unreadCount}
          isNotificationRead={ntf.isRead}
          onNotificationClick={handleNotificationClick}
          onMarkAllNotificationsRead={ntf.markAllRead}
          onViewAllNotifications={() => navigate("/notifications")}
          loading={summary.loading}
          onRefresh={handleRefresh}
        />

        <div className="flex w-full flex-col gap-3 p-4 sm:gap-3 sm:p-[18px] sm:px-[26px]">
          {justSignedUp && user && <WelcomeBanner name={user.name} />}

          {summary.loading ? (
            <div className="grid grid-cols-1 gap-3 min-[900px]:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="flex h-[172px] items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[13px] text-[var(--text-subtle)]"
                >
                  {tc("loading")}
                </div>
              ))}
            </div>
          ) : summary.error ? (
            <div className="rounded-2xl border border-[var(--status-red-bg)] bg-[var(--status-red-bg)] p-6 text-center text-[13px] text-[var(--status-red-fg)]">
              {summary.error}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 min-[900px]:grid-cols-3">
              {summary.vehicleSummary && (
                <SummaryCard
                  data={summary.vehicleSummary}
                  to="/fleet"
                  onStatClick={(label, count) =>
                    showToast(t("▸ Vehicles · {{label}} ({{count}})", { label, count }))
                  }
                />
              )}
              {summary.driverSummary && (
                <SummaryCard
                  data={summary.driverSummary}
                  to="/drivers"
                  onStatClick={(label, count) =>
                    showToast(t("▸ Drivers · {{label}} ({{count}})", { label, count }))
                  }
                />
              )}
              {summary.requestSummary && (
                <SummaryCard
                  data={summary.requestSummary}
                  to="/requests"
                  onStatClick={(label, count) =>
                    showToast(t("▸ Requests · {{label}} ({{count}})", { label, count }))
                  }
                  footer={
                    <RequestsFooter
                      onTimeCount={summary.onTimeCount}
                      delayedCount={summary.delayedCount}
                      onOntime={() => showToast(t("▸ Requests · In-Progress · On-time ({{count}})", { count: summary.onTimeCount }))}
                      onDelayed={() => showToast(t("▸ Requests · In-Progress · Delayed ({{count}})", { count: summary.delayedCount }))}
                    />
                  }
                />
              )}
            </div>
          )}

          <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-[1.55fr_1fr]">
            <TripTrackingCard
              rows={summary.liveTrips}
              activeTotal={summary.liveTripsTotal}
              delayedCount={summary.liveTripsDelayed}
              onRowClick={(tripId) => navigate("/tracking", { state: { openTripId: tripId } })}
            />
            <NeedsAttentionCard items={summary.feedItems} totalCount={summary.feedItemsTotal} onAction={handleNeedsAttentionAction} />
          </div>

          <KpiStrip items={summary.kpis} />
        </div>
      </main>

      <Toast message={toast} />
    </div>
  )
}
