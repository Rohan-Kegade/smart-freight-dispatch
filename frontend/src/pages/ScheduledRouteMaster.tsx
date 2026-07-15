import { useTranslation } from "react-i18next"
import { Sidebar } from "@/components/shell/Sidebar"
import { Toast } from "@/components/shell/Toast"
import { ScheduledRouteTopBar } from "@/components/scheduled-route/ScheduledRouteTopBar"
import { FilterRow } from "@/components/scheduled-route/FilterRow"
import { BulkActionBar } from "@/components/scheduled-route/BulkActionBar"
import { ScheduledRouteTable } from "@/components/scheduled-route/ScheduledRouteTable"
import { Pagination } from "@/components/vehicle-master/Pagination"
import { ScheduledRouteDrawer } from "@/components/scheduled-route/ScheduledRouteDrawer"
import { NewScheduledRouteModal } from "@/components/scheduled-route/NewScheduledRouteModal"
import { ScheduledRouteDetailView } from "@/components/scheduled-route/ScheduledRouteDetailView"
import { useMobileNav } from "@/hooks/useMobileNav"
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse"
import { useScheduledRouteMaster } from "@/hooks/useScheduledRouteMaster"

export function ScheduledRouteMaster() {
  const { t } = useTranslation("contracts")
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const sm = useScheduledRouteMaster()

  return (
    <div className="relative flex min-h-screen bg-[var(--surface-page)]">
      <Sidebar
        navOpen={navOpen}
        onClose={closeNav}
        onPlaceholderClick={() => sm.showToast(t("▸ Navigating…"))}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <ScheduledRouteTopBar
          totalCount={sm.totalCount}
          activeCount={sm.activeCount}
          search={sm.search}
          onSearchChange={sm.onSearchChange}
          onToggleNav={toggleNav}
          onExport={sm.exportAll}
          onAdd={sm.openAddModal}
          loading={sm.loading}
          onRefresh={sm.reload}
        />

        <div className="flex w-full flex-col gap-3.5 p-3.5 sm:p-[18px] sm:px-[26px]">
          {sm.viewRoute ? (
            <ScheduledRouteDetailView
              route={sm.viewRoute}
              client={sm.clientById.get(sm.viewRoute.clientId)}
              vehicle={sm.viewRoute.defaultAssignment.defaultVehicleId ? sm.vehicleById.get(sm.viewRoute.defaultAssignment.defaultVehicleId) : undefined}
              driver={sm.viewRoute.defaultAssignment.defaultDriverId ? sm.driverById.get(sm.viewRoute.defaultAssignment.defaultDriverId) : undefined}
              nextOccurrence={sm.nextOccurrenceById.get(sm.viewRoute.id) ?? null}
              upcomingInstances={sm.viewUpcomingInstances}
              onBack={sm.closeRouteView}
              onEdit={() => {
                if (!sm.viewRoute) return
                sm.closeRouteView()
                sm.openRoute(sm.viewRoute)
              }}
              onPause={sm.pause}
              onEnd={sm.end}
              onReactivate={sm.reactivate}
              onDelete={sm.remove}
            />
          ) : sm.drawerOpen ? (
            <ScheduledRouteDrawer sm={sm} />
          ) : (
            <>
              <FilterRow
                search={sm.search}
                onSearchChange={sm.onSearchChange}
                fStatus={sm.fStatus}
                onStatusFilterChange={sm.onStatusFilterChange}
                fPattern={sm.fPattern}
                onPatternFilterChange={sm.onPatternFilterChange}
                fClientId={sm.fClientId}
                onClientFilterChange={sm.onClientFilterChange}
                fVehicleType={sm.fVehicleType}
                onVehicleTypeFilterChange={sm.onVehicleTypeFilterChange}
                clients={sm.clients}
                hasActiveFilters={sm.hasActiveFilters}
                onClearFilters={sm.clearFilters}
                columns={sm.columns}
                isColumnVisible={sm.isColumnVisible}
                onToggleColumn={sm.toggleColumn}
                onResetColumns={sm.resetColumns}
              />

              {sm.loading ? (
                <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[13px] text-[var(--text-subtle)]">{t("Loading scheduled routes…")}</div>
              ) : sm.error ? (
                <div className="rounded-[14px] border border-[var(--status-red-bg)] bg-[var(--status-red-bg)] p-12 text-center text-[13px] text-[var(--status-red-fg)]">{sm.error}</div>
              ) : (
                <>
                  {sm.selCount > 0 && (
                    <BulkActionBar
                      selCount={sm.selCount}
                      onPause={sm.bulkPause}
                      onReactivate={sm.bulkReactivate}
                      onEnd={sm.bulkEnd}
                      onExport={sm.bulkExport}
                      onClear={sm.clearSelection}
                    />
                  )}

                  <ScheduledRouteTable
                    routes={sm.pageItems}
                    clientById={sm.clientById}
                    vehicleById={sm.vehicleById}
                    driverById={sm.driverById}
                    nextOccurrenceById={sm.nextOccurrenceById}
                    sel={sm.sel}
                    allSelected={sm.allSelected}
                    onToggleSelectAll={sm.toggleSelectAll}
                    onToggleSelect={sm.toggleSelect}
                    onRowClick={sm.openRoute}
                    onViewClick={sm.openRouteView}
                    onPause={sm.pause}
                    onEnd={sm.end}
                    onReactivate={sm.reactivate}
                    isColumnVisible={sm.isColumnVisible}
                  />

                  <Pagination
                    currentPage={sm.currentPage}
                    totalPages={sm.totalPages}
                    filteredCount={sm.filteredCount}
                    pageSize={sm.pageSize}
                    onPrev={sm.prevPage}
                    onNext={sm.nextPage}
                    onGoTo={sm.goToPage}
                  />
                </>
              )}
            </>
          )}
        </div>
      </main>

      <NewScheduledRouteModal
        open={sm.addModalOpen}
        clients={sm.clients}
        vehicles={sm.vehicles}
        drivers={sm.drivers}
        existingRoutes={sm.routes}
        onClose={sm.closeAddModal}
        onCreated={sm.onRouteCreated}
      />
      <Toast message={sm.toast} />
    </div>
  )
}
