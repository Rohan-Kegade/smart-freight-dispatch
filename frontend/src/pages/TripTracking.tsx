import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Sidebar } from "@/components/shell/Sidebar"
import { Toast } from "@/components/shell/Toast"
import { TripTrackingTopBar } from "@/components/trip-tracking/TripTrackingTopBar"
import { StatStrip } from "@/components/trip-tracking/StatStrip"
import { TabRow } from "@/components/trip-tracking/TabRow"
import { ActiveFilterRow } from "@/components/trip-tracking/ActiveFilterRow"
import { TripsTable } from "@/components/trip-tracking/TripsTable"
import { ExceptionFilterRow } from "@/components/trip-tracking/ExceptionFilterRow"
import { ExceptionsList } from "@/components/trip-tracking/ExceptionsList"
import { TripDrawer } from "@/components/trip-tracking/TripDrawer"
import { UpdateStatusModal } from "@/components/trip-tracking/UpdateStatusModal"
import { FlagIssueModal } from "@/components/trip-tracking/FlagIssueModal"
import { useMobileNav } from "@/hooks/useMobileNav"
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse"
import { useTripTracking } from "@/hooks/useTripTracking"

export function TripTracking() {
  const { t } = useTranslation("tripTracking")
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const tt = useTripTracking()
  const location = useLocation()

  useEffect(() => {
    const openTripId = (location.state as { openTripId?: string } | null)?.openTripId
    if (openTripId) tt.onRowClick(openTripId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const updateModalTrip = tt.updateModal ? tt.trips.find((t) => t.id === tt.updateModal!.tripId) : undefined
  const flagModalTrip = tt.flagModal ? tt.trips.find((t) => t.id === tt.flagModal!.tripId) : undefined

  return (
    <div className="relative flex min-h-screen bg-[var(--surface-page)]">
      <Sidebar
        navOpen={navOpen}
        onClose={closeNav}
        onPlaceholderClick={() => tt.showToast(t("▸ Navigating…"))}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <TripTrackingTopBar
          lastUpdated={tt.lastUpdated}
          refreshing={tt.refreshing}
          onRefresh={tt.onRefresh}
          search={tt.search}
          onSearchChange={tt.setSearch}
          onToggleNav={toggleNav}
        />

        <div className="flex w-full flex-col gap-4 p-3.5 pb-[30px] sm:px-6 sm:py-[18px] sm:pb-9">
          {tt.drawerTrip ? (
            <TripDrawer trip={tt.drawerTrip} onClose={tt.closeDrawer} onUpdate={tt.openUpdate} onFlag={tt.openFlag} />
          ) : (
            <>
              <StatStrip
                activeCount={tt.activeCount}
                onTimeCount={tt.onTimeCount}
                delayedCount={tt.delayedCount}
                openExcCount={tt.openExcCount}
                completedToday={tt.completedToday}
              />

              <TabRow tab={tt.tab} onTabChange={tt.setTab} activeCount={tt.activeCount} openExcCount={tt.openExcCount} />

              {tt.tab === "active" ? (
                tt.loading ? (
                  <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[13px] text-[var(--text-subtle)]">
                    {t("Loading trips…")}
                  </div>
                ) : tt.error ? (
                  <div className="rounded-[14px] border border-[var(--status-red-bg)] bg-[var(--status-red-bg)] p-12 text-center text-[13px] text-[var(--status-red-fg)]">{tt.error}</div>
                ) : (
                  <>
                    <ActiveFilterRow
                      fMilestone={tt.fMilestone}
                      onFMilestone={tt.setFMilestone}
                      fPunct={tt.fPunct}
                      onFPunct={tt.setFPunct}
                      fType={tt.fType}
                      onFType={tt.setFType}
                    />
                    <TripsTable trips={tt.shownTrips} onRowClick={tt.onRowClick} onUpdate={tt.openUpdate} onCall={tt.onCall} onMap={tt.onMap} onFlag={tt.openFlag} />
                  </>
                )
              ) : tt.excLoading ? (
                <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[13px] text-[var(--text-subtle)]">
                  {t("Loading exceptions…")}
                </div>
              ) : tt.excError ? (
                <div className="rounded-[14px] border border-[var(--status-red-bg)] bg-[var(--status-red-bg)] p-12 text-center text-[13px] text-[var(--status-red-fg)]">{tt.excError}</div>
              ) : (
                <>
                  <ExceptionFilterRow
                    eType={tt.eType}
                    onEType={tt.setEType}
                    eSeverity={tt.eSeverity}
                    onESeverity={tt.setESeverity}
                    eStatus={tt.eStatus}
                    onEStatus={tt.setEStatus}
                  />
                  <ExceptionsList
                    openExceptions={tt.visibleOpen}
                    noOpenExc={tt.noOpenExc}
                    hasResolvedSection={tt.hasResolvedSection}
                    resolvedExceptions={tt.visibleResolved}
                    onNotify={tt.onNotifyClient}
                    onReassign={tt.onReassign}
                    onView={tt.onViewTrip}
                    onResolve={tt.resolveException}
                  />
                </>
              )}
            </>
          )}
        </div>
      </main>

      {tt.updateModal && updateModalTrip && (
        <UpdateStatusModal
          trip={updateModalTrip}
          state={tt.updateModal}
          onSelectTarget={tt.setUpdateTarget}
          onTimestampChange={tt.setUpdateTimestamp}
          onNoteChange={tt.setUpdateNote}
          onRecipientChange={tt.setUpdateRecipient}
          onTogglePod={tt.toggleUpdatePod}
          onClose={tt.closeUpdateModal}
          onSave={tt.saveUpdate}
        />
      )}

      {tt.flagModal && flagModalTrip && (
        <FlagIssueModal
          trip={flagModalTrip}
          state={tt.flagModal}
          onTypeChange={tt.setFlagType}
          onSeverityChange={tt.setFlagSeverity}
          onDescChange={tt.setFlagDesc}
          onClose={tt.closeFlagModal}
          onCreate={tt.createException}
        />
      )}

      <Toast message={tt.toast} />
    </div>
  )
}
