import { useLocation, useNavigate } from "react-router-dom"
import { Sidebar } from "@/components/shell/Sidebar"
import { Toast } from "@/components/shell/Toast"
import { TopBar } from "@/components/dashboard/TopBar"
import { AlertStrip } from "@/components/dashboard/AlertStrip"
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner"
import { SummaryCard } from "@/components/dashboard/SummaryCard"
import { RequestsFooter } from "@/components/dashboard/RequestsFooter"
import { TimelineCard } from "@/components/dashboard/TimelineCard"
import { NeedsAttentionCard } from "@/components/dashboard/NeedsAttentionCard"
import { KpiStrip } from "@/components/dashboard/KpiStrip"
import { useMobileNav } from "@/hooks/useMobileNav"
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse"
import { useToast } from "@/hooks/useToast"
import { useAuth } from "@/context/AuthContext"
import { useDashboardSummary } from "@/hooks/useDashboardSummary"
import type { FeedItem } from "@/types/dashboard"

export function Dashboard() {
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const { toast, showToast } = useToast()
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const justSignedUp = !!(location.state as { justSignedUp?: boolean } | null)?.justSignedUp
  const summary = useDashboardSummary()

  function handleNeedsAttentionAction(item: FeedItem) {
    if (item.type === "delay" && item.tripId) {
      navigate("/tracking", { state: { openTripId: item.tripId } })
    } else if (item.type === "unmatched" && item.requestId) {
      navigate("/requests", { state: { presetSearch: item.requestId } })
    } else if (item.type === "doc" && item.vehicleId) {
      navigate("/fleet", { state: { openVehicleId: item.vehicleId } })
    } else if (item.type === "doc" && item.driverId) {
      navigate("/drivers", { state: { openDriverId: item.driverId, tab: "license" } })
    } else if (item.type === "clock" && item.driverId) {
      navigate("/drivers", { state: { openDriverId: item.driverId, tab: "duty" } })
    } else {
      showToast(`✓ ${item.action} — ${item.title}`)
    }
  }

  return (
    <div className="relative flex min-h-screen bg-[var(--surface-page)]">
      <Sidebar
        navOpen={navOpen}
        onClose={closeNav}
        onPlaceholderClick={() => showToast("▸ Navigating…")}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <TopBar
          onToggleNav={toggleNav}
          onBell={() => showToast("🔔 7 new notifications")}
          onNewRequest={() => showToast("＋ Opening New Request form…")}
        />

        <div className="flex w-full flex-col gap-4.5 p-4 sm:gap-[18px] sm:p-[22px] sm:px-[26px]">
          {justSignedUp && user && <WelcomeBanner name={user.name} />}
          <AlertStrip onAlertClick={(text) => showToast(`⚠ ${text}`)} />

          {summary.loading ? (
            <div className="grid grid-cols-1 gap-4.5 min-[900px]:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="flex h-[172px] items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[13px] text-[var(--text-subtle)]"
                >
                  Loading…
                </div>
              ))}
            </div>
          ) : summary.error ? (
            <div className="rounded-2xl border border-[var(--status-red-bg)] bg-[var(--status-red-bg)] p-6 text-center text-[13px] text-[var(--status-red-fg)]">
              {summary.error}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4.5 min-[900px]:grid-cols-3">
              {summary.vehicleSummary && (
                <SummaryCard
                  data={summary.vehicleSummary}
                  onStatClick={(label, count) =>
                    showToast(`▸ Vehicles · ${label} (${count})`)
                  }
                />
              )}
              {summary.driverSummary && (
                <SummaryCard
                  data={summary.driverSummary}
                  onStatClick={(label, count) =>
                    showToast(`▸ Drivers · ${label} (${count})`)
                  }
                />
              )}
              {summary.requestSummary && (
                <SummaryCard
                  data={summary.requestSummary}
                  onStatClick={(label, count) =>
                    showToast(`▸ Requests · ${label} (${count})`)
                  }
                  footer={
                    <RequestsFooter
                      onTimeCount={summary.onTimeCount}
                      delayedCount={summary.delayedCount}
                      onOntime={() => showToast(`▸ Requests · In-Progress · On-time (${summary.onTimeCount})`)}
                      onDelayed={() => showToast(`▸ Requests · In-Progress · Delayed (${summary.delayedCount})`)}
                    />
                  }
                />
              )}
            </div>
          )}

          <div className="grid grid-cols-1 items-stretch gap-4.5 lg:grid-cols-[1.55fr_1fr]">
            <TimelineCard
              rows={summary.timelineRows}
              onRowClick={(plate) => showToast(`▸ ${plate} — vehicle schedule`)}
            />
            <NeedsAttentionCard items={summary.feedItems} onAction={handleNeedsAttentionAction} />
          </div>

          <KpiStrip items={summary.kpis} />
        </div>
      </main>

      <Toast message={toast} />
    </div>
  )
}
