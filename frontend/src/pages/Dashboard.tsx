import { useCallback, useEffect, useRef, useState } from "react"
import { Sidebar } from "@/components/dashboard/Sidebar"
import { TopBar } from "@/components/dashboard/TopBar"
import { AlertStrip } from "@/components/dashboard/AlertStrip"
import { SummaryCard } from "@/components/dashboard/SummaryCard"
import { RequestsFooter } from "@/components/dashboard/RequestsFooter"
import { TimelineCard } from "@/components/dashboard/TimelineCard"
import { NeedsAttentionCard } from "@/components/dashboard/NeedsAttentionCard"
import { KpiStrip } from "@/components/dashboard/KpiStrip"
import { Toast } from "@/components/dashboard/Toast"
import {
  driverSummary,
  requestSummary,
  vehicleSummary,
} from "@/lib/mock-data/dashboard"

export function Dashboard() {
  const [navOpen, setNavOpen] = useState(false)
  const [toast, setToast] = useState("")
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const showToast = useCallback((message: string) => {
    if (toastTimeout.current) clearTimeout(toastTimeout.current)
    setToast(message)
    toastTimeout.current = setTimeout(() => setToast(""), 2600)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimeout.current) clearTimeout(toastTimeout.current)
    }
  }, [])

  return (
    <div className="relative flex min-h-screen bg-[#f4f6f8]">
      <Sidebar
        navOpen={navOpen}
        onNavItemClick={() => {
          showToast("▸ Navigating…")
          setNavOpen(false)
        }}
        onClose={() => setNavOpen(false)}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <TopBar
          onToggleNav={() => setNavOpen((v) => !v)}
          onBell={() => showToast("🔔 7 new notifications")}
          onNewRequest={() => showToast("＋ Opening New Request form…")}
        />

        <div className="flex w-full max-w-[1500px] flex-col gap-4.5 p-4 sm:gap-[18px] sm:p-[22px] sm:px-[26px]">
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
