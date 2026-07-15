import { useEffect, useRef } from "react"
import { useLocation } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Sidebar } from "@/components/shell/Sidebar"
import { Toast } from "@/components/shell/Toast"
import { VehicleTopBar } from "@/components/vehicle-master/VehicleTopBar"
import { FilterRow } from "@/components/vehicle-master/FilterRow"
import { BulkActionBar } from "@/components/vehicle-master/BulkActionBar"
import { VehicleTable } from "@/components/vehicle-master/VehicleTable"
import { VehicleGrid } from "@/components/vehicle-master/VehicleGrid"
import { Pagination } from "@/components/vehicle-master/Pagination"
import { VehicleDrawer } from "@/components/vehicle-master/VehicleDrawer"
import { VehicleDetailView } from "@/components/vehicle-master/VehicleDetailView"
import { useMobileNav } from "@/hooks/useMobileNav"
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse"
import { useVehicleMaster } from "@/hooks/useVehicleMaster"

export function VehicleMaster() {
  const { t } = useTranslation("fleet")
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const vm = useVehicleMaster()
  const location = useLocation()
  const handledOpenId = useRef<string | null>(null)

  useEffect(() => {
    const openVehicleId = (location.state as { openVehicleId?: string } | null)?.openVehicleId
    if (!openVehicleId || handledOpenId.current === openVehicleId || vm.vehicles.length === 0) return
    const vehicle = vm.vehicles.find((v) => v.id === openVehicleId)
    if (!vehicle) return
    handledOpenId.current = openVehicleId
    vm.openVehicle(vehicle)
    vm.setActiveTab("compliance")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vm.vehicles])

  return (
    <div className="relative flex min-h-screen bg-[var(--surface-page)]">
      <Sidebar
        navOpen={navOpen}
        onClose={closeNav}
        onPlaceholderClick={() => vm.showToast(t("▸ Navigating…"))}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <VehicleTopBar
          totalCount={vm.totalCount}
          complianceRiskCount={vm.complianceRiskCount}
          search={vm.search}
          onSearchChange={vm.onSearchChange}
          onToggleNav={toggleNav}
          onExport={vm.exportAll}
          onAdd={vm.openAdd}
          loading={vm.loading}
          onRefresh={vm.reload}
        />

        <div className="flex w-full flex-col gap-3.5 p-3.5 sm:p-[18px] sm:px-[26px]">
          {vm.viewVehicle ? (
            <VehicleDetailView
              vehicle={vm.viewVehicle}
              onBack={vm.closeVehicleView}
              onEdit={() => {
                if (!vm.viewVehicle) return
                vm.closeVehicleView()
                vm.openVehicle(vm.viewVehicle)
              }}
              onToggleActive={vm.toggleVehicleActive}
              onDelete={(v) => vm.deleteVehicle(v.id, v.regNo)}
            />
          ) : vm.drawerOpen ? (
            <VehicleDrawer vm={vm} />
          ) : (
            <>
              <FilterRow
                search={vm.search}
                onSearchChange={vm.onSearchChange}
                fType={vm.fType}
                onTypeFilterChange={vm.onTypeFilterChange}
                fStatus={vm.fStatus}
                onStatusFilterChange={vm.onStatusFilterChange}
                fCompliance={vm.fCompliance}
                onComplianceFilterChange={vm.onComplianceFilterChange}
                hasActiveFilters={vm.hasActiveFilters}
                onClearFilters={vm.clearFilters}
                view={vm.view}
                onViewChange={vm.setView}
                columns={vm.columns}
                isColumnVisible={vm.isColumnVisible}
                onToggleColumn={vm.toggleColumn}
                onResetColumns={vm.resetColumns}
              />

              {vm.loading ? (
                <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[13px] text-[var(--text-subtle)]">{t("Loading vehicles…")}</div>
              ) : vm.error ? (
                <div className="rounded-[14px] border border-[var(--status-red-bg)] bg-[var(--status-red-bg)] p-12 text-center text-[13px] text-[var(--status-red-fg)]">{vm.error}</div>
              ) : (
                <>
                  {vm.selCount > 0 && (
                    <BulkActionBar
                      selCount={vm.selCount}
                      onSetIdle={() => vm.bulkSetStatus("idle", t("Idle"))}
                      onSetMaintenance={() => vm.bulkSetStatus("maintenance", t("Maintenance"))}
                      onSetInactive={() => vm.bulkSetStatus("inactive", t("Inactive"))}
                      onExport={vm.bulkExport}
                      onClear={vm.clearSelection}
                    />
                  )}

                  {vm.view === "table" ? (
                    <VehicleTable
                      vehicles={vm.pageItems}
                      sel={vm.sel}
                      allSelected={vm.allSelected}
                      onToggleSelectAll={vm.toggleSelectAll}
                      onToggleSelect={vm.toggleSelect}
                      onRowClick={vm.openVehicle}
                      onViewClick={vm.openVehicleView}
                      onToggleActive={vm.toggleVehicleActive}
                      onDriverClick={vm.viewDriverProfile}
                      isColumnVisible={vm.isColumnVisible}
                    />
                  ) : (
                    <VehicleGrid vehicles={vm.pageItems} onCardClick={vm.openVehicle} />
                  )}

                  <Pagination
                    currentPage={vm.currentPage}
                    totalPages={vm.totalPages}
                    filteredCount={vm.filteredCount}
                    pageSize={vm.pageSize}
                    onPrev={vm.prevPage}
                    onNext={vm.nextPage}
                    onGoTo={vm.goToPage}
                  />
                </>
              )}
            </>
          )}
        </div>
      </main>

      <Toast message={vm.toast} />
    </div>
  )
}
