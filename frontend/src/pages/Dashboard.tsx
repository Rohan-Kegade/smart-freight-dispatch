import { useLocation } from "react-router-dom"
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
import {
  driverSummary,
  requestSummary,
  vehicleSummary,
} from "@/lib/mock-data/dashboard"

export function Dashboard() {
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const { toast, showToast } = useToast()
  const { user } = useAuth()
  const location = useLocation()
  const justSignedUp = !!(location.state as { justSignedUp?: boolean } | null)?.justSignedUp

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

          <div className="grid grid-cols-1 gap-4.5 min-[900px]:grid-cols-3">
            <SummaryCard
              data={vehicleSummary}
              onStatClick={(label, count) =>
                showToast(`▸ Vehicles · ${label} (${count})`)
              }
            />
            <SummaryCard
              data={driverSummary}
              onStatClick={(label, count) =>
                showToast(`▸ Drivers · ${label} (${count})`)
              }
            />
            <SummaryCard
              data={requestSummary}
              onStatClick={(label, count) =>
                showToast(`▸ Requests · ${label} (${count})`)
              }
              footer={
                <RequestsFooter
                  onOntime={() => showToast("▸ Requests · In-Progress · On-time (28)")}
                  onDelayed={() => showToast("▸ Requests · In-Progress · Delayed (6)")}
                />
              }
            />
          </div>

          <div className="grid grid-cols-1 items-start gap-4.5 lg:grid-cols-[1.55fr_1fr]">
            <TimelineCard
              onViewGantt={() => showToast("▸ Opening Fleet Gantt…")}
              onRowClick={(plate) => showToast(`▸ ${plate} — vehicle schedule`)}
            />
            <NeedsAttentionCard
              onAction={(action, title) => showToast(`✓ ${action} — ${title}`)}
            />
          </div>

          <KpiStrip />
        </div>
      </main>

      <Toast message={toast} />
    </div>
  )
}
