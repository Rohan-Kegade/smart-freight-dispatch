import { useTranslation } from "react-i18next"
import { Sidebar } from "@/components/shell/Sidebar"
import { Toast } from "@/components/shell/Toast"
import { DriverScheduleTopBar } from "@/components/driver-schedule/DriverScheduleTopBar"
import { DriverFilterBar } from "@/components/driver-schedule/DriverFilterBar"
import { DriverGanttChart } from "@/components/driver-schedule/DriverGanttChart"
import { DriverSummaryLegendBar } from "@/components/driver-schedule/DriverSummaryLegendBar"
import { DriverBlockPopover } from "@/components/driver-schedule/DriverBlockPopover"
import { useMobileNav } from "@/hooks/useMobileNav"
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse"
import { useDriverSchedule } from "@/hooks/useDriverSchedule"

export function DriverSchedule() {
  const { t } = useTranslation("drivers")
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const ds = useDriverSchedule()

  return (
    <div className="relative flex min-h-screen bg-[var(--surface-page)]">
      <Sidebar
        navOpen={navOpen}
        onClose={closeNav}
        onPlaceholderClick={() => ds.showToast(t("▸ Navigating…"))}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <DriverScheduleTopBar
          windowLabel={ds.windowLabel}
          mode={ds.mode}
          onModeChange={ds.setMode}
          onToggleNav={toggleNav}
          onExport={ds.onExport}
          onNewRequest={ds.onNewRequest}
        />

        {ds.loading ? (
          <div className="m-3.5 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[13px] text-[var(--text-subtle)] sm:m-[18px] sm:mx-6">
            {t("Loading driver schedule…")}
          </div>
        ) : ds.error ? (
          <div className="m-3.5 rounded-[14px] border border-[var(--status-red-bg)] bg-[var(--status-red-bg)] p-12 text-center text-[13px] text-[var(--status-red-fg)] sm:m-[18px] sm:mx-6">
            {ds.error}
          </div>
        ) : (
          <>
            <DriverFilterBar
              classFilter={ds.classFilter}
              onToggleClass={ds.toggleClass}
              statusFilter={ds.statusFilter}
              onToggleStatus={ds.toggleStatus}
              depot={ds.depot}
              onDepotChange={ds.setDepot}
              search={ds.search}
              onSearchChange={ds.setSearch}
              groupBy={ds.groupBy}
              onGroupByChange={ds.setGroupBy}
              zoom={ds.zoom}
              onZoomChange={ds.setZoom}
              onToday={ds.onToday}
              onPrev={ds.onPrev}
              onNext={ds.onNext}
              hasCustomRange={ds.hasCustomRange}
              customStart={ds.customStart}
              onCustomStartChange={ds.setCustomStart}
              customEnd={ds.customEnd}
              onCustomEndChange={ds.setCustomEnd}
            />

            <div className="flex w-full flex-col gap-3.5 p-3.5 sm:p-[18px] sm:px-6">
              <DriverGanttChart
                chartRef={ds.chartRef}
                leftW={ds.leftW}
                timelineW={ds.timelineW}
                totalW={ds.totalW}
                axisH={ds.axisH}
                rowH={ds.rowH}
                gridPx={ds.gridPx}
                shownCount={ds.shownCount}
                dayBands={ds.dayBands}
                hourTicks={ds.hourTicks}
                vlines={ds.vlines}
                nowVisible={ds.nowVisible}
                nowLeft={ds.nowLeft}
                nowClock={ds.nowClock}
                groups={ds.groups}
              />

              <DriverSummaryLegendBar summary={ds.summary} />
            </div>
          </>
        )}
      </main>

      {ds.popover && <DriverBlockPopover popover={ds.popover} onClose={ds.closePopover} />}
      <Toast message={ds.toast} />
    </div>
  )
}
