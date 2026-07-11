import { useTranslation } from "react-i18next"
import { Sidebar } from "@/components/shell/Sidebar"
import { Toast } from "@/components/shell/Toast"
import { ScheduleTopBar } from "@/components/vehicle-schedule/ScheduleTopBar"
import { FilterBar } from "@/components/vehicle-schedule/FilterBar"
import { GanttChart } from "@/components/vehicle-schedule/GanttChart"
import { SummaryLegendBar } from "@/components/vehicle-schedule/SummaryLegendBar"
import { BlockPopover } from "@/components/vehicle-schedule/BlockPopover"
import { useMobileNav } from "@/hooks/useMobileNav"
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse"
import { useVehicleSchedule } from "@/hooks/useVehicleSchedule"

export function VehicleSchedule() {
  const { t } = useTranslation("fleet")
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const vs = useVehicleSchedule()

  return (
    <div className="relative flex min-h-screen bg-[var(--surface-page)]">
      <Sidebar
        navOpen={navOpen}
        onClose={closeNav}
        onPlaceholderClick={() => vs.showToast(t("▸ Navigating…"))}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <ScheduleTopBar
          windowLabel={vs.windowLabel}
          mode={vs.mode}
          onModeChange={vs.setMode}
          onToggleNav={toggleNav}
          onExport={vs.onExport}
          onNewRequest={vs.onNewRequest}
        />

        {vs.loading ? (
          <div className="m-3.5 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[13px] text-[var(--text-subtle)] sm:m-[18px] sm:mx-6">
            {t("Loading vehicle schedule…")}
          </div>
        ) : vs.error ? (
          <div className="m-3.5 rounded-[14px] border border-[var(--status-red-bg)] bg-[var(--status-red-bg)] p-12 text-center text-[13px] text-[var(--status-red-fg)] sm:m-[18px] sm:mx-6">
            {vs.error}
          </div>
        ) : (
          <>
            <FilterBar
              fTypes={vs.fTypes}
              onToggleType={vs.toggleType}
              fStatuses={vs.fStatuses}
              onToggleStatus={vs.toggleStatus}
              depot={vs.depot}
              onDepotChange={vs.setDepot}
              search={vs.search}
              onSearchChange={vs.setSearch}
              zoom={vs.zoom}
              onZoomChange={vs.setZoom}
              onToday={vs.onToday}
              onPrev={vs.onPrev}
              onNext={vs.onNext}
              hasCustomRange={vs.hasCustomRange}
              customStart={vs.customStart}
              onCustomStartChange={vs.setCustomStart}
              customEnd={vs.customEnd}
              onCustomEndChange={vs.setCustomEnd}
            />

            <div className="flex w-full flex-col gap-3.5 p-3.5 sm:p-[18px] sm:px-6">
              <GanttChart
                chartRef={vs.chartRef}
                leftW={vs.leftW}
                timelineW={vs.timelineW}
                totalW={vs.totalW}
                axisH={vs.axisH}
                rowH={vs.rowH}
                gridPx={vs.gridPx}
                shownCount={vs.shownCount}
                dayBands={vs.dayBands}
                hourTicks={vs.hourTicks}
                vlines={vs.vlines}
                nowVisible={vs.nowVisible}
                nowLeft={vs.nowLeft}
                nowClock={vs.nowClock}
                groups={vs.groups}
              />

              <SummaryLegendBar summary={vs.summary} />
            </div>
          </>
        )}
      </main>

      {vs.popover && <BlockPopover popover={vs.popover} onClose={vs.closePopover} />}
      <Toast message={vs.toast} />
    </div>
  )
}
