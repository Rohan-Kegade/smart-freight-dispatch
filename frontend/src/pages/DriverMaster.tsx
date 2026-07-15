import { useEffect, useRef } from "react"
import { useLocation } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Sidebar } from "@/components/shell/Sidebar"
import { Toast } from "@/components/shell/Toast"
import { DriverTopBar } from "@/components/driver-master/DriverTopBar"
import { FilterRow } from "@/components/driver-master/FilterRow"
import { BulkActionBar } from "@/components/driver-master/BulkActionBar"
import { DriverTable } from "@/components/driver-master/DriverTable"
import { DriverGrid } from "@/components/driver-master/DriverGrid"
import { Pagination } from "@/components/vehicle-master/Pagination"
import { DriverDrawer } from "@/components/driver-master/DriverDrawer"
import { DriverDetailView } from "@/components/driver-master/DriverDetailView"
import { InvitePortalModal } from "@/components/driver-master/InvitePortalModal"
import { useMobileNav } from "@/hooks/useMobileNav"
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse"
import { useDriverMaster } from "@/hooks/useDriverMaster"
import type { DriverDrawerTab } from "@/types/driver"

export function DriverMaster() {
  const { t } = useTranslation("drivers")
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const dm = useDriverMaster()
  const location = useLocation()
  const handledOpenId = useRef<string | null>(null)

  useEffect(() => {
    const state = location.state as { openDriverId?: string; tab?: DriverDrawerTab } | null
    const openDriverId = state?.openDriverId
    if (!openDriverId || handledOpenId.current === openDriverId || dm.drivers.length === 0) return
    const driver = dm.drivers.find((d) => d.id === openDriverId)
    if (!driver) return
    handledOpenId.current = openDriverId
    dm.openDriver(driver)
    if (state?.tab) dm.setActiveTab(state.tab)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dm.drivers])

  return (
    <div className="relative flex min-h-screen bg-[var(--surface-page)]">
      <Sidebar
        navOpen={navOpen}
        onClose={closeNav}
        onPlaceholderClick={() => dm.showToast(t("▸ Navigating…"))}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <DriverTopBar
          totalCount={dm.totalCount}
          complianceRiskCount={dm.complianceRiskCount}
          dutyRiskCount={dm.dutyRiskCount}
          search={dm.search}
          onSearchChange={dm.onSearchChange}
          onToggleNav={toggleNav}
          onExport={dm.exportAll}
          onAdd={dm.openAdd}
          loading={dm.loading}
          onRefresh={dm.reload}
        />

        <div className="flex w-full flex-col gap-3.5 p-3.5 sm:p-[18px] sm:px-[26px]">
          {dm.viewDriver ? (
            <DriverDetailView
              driver={dm.viewDriver}
              onBack={dm.closeDriverView}
              onEdit={() => {
                if (!dm.viewDriver) return
                dm.closeDriverView()
                dm.openDriver(dm.viewDriver)
              }}
              onToggleActive={dm.toggleDriverActive}
              onInvite={dm.openPortalInvite}
              onDelete={(d) => dm.deleteDriver(d.id, d.name)}
            />
          ) : dm.drawerOpen ? (
            <DriverDrawer vm={dm} />
          ) : (
            <>
              <FilterRow
                search={dm.search}
                onSearchChange={dm.onSearchChange}
                fStatus={dm.fStatus}
                onStatusFilterChange={dm.onStatusFilterChange}
                fClass={dm.fClass}
                onClassFilterChange={dm.onClassFilterChange}
                fCompliance={dm.fCompliance}
                onComplianceFilterChange={dm.onComplianceFilterChange}
                hasActiveFilters={dm.hasActiveFilters}
                onClearFilters={dm.clearFilters}
                view={dm.view}
                onViewChange={dm.setView}
                columns={dm.columns}
                isColumnVisible={dm.isColumnVisible}
                onToggleColumn={dm.toggleColumn}
                onResetColumns={dm.resetColumns}
              />

              {dm.loading ? (
                <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[13px] text-[var(--text-subtle)]">{t("Loading drivers…")}</div>
              ) : dm.error ? (
                <div className="rounded-[14px] border border-[var(--status-red-bg)] bg-[var(--status-red-bg)] p-12 text-center text-[13px] text-[var(--status-red-fg)]">{dm.error}</div>
              ) : (
                <>
                  {dm.selCount > 0 && (
                    <BulkActionBar
                      selCount={dm.selCount}
                      onSetIdle={() => dm.bulkSetStatus("idle", t("Idle"))}
                      onSetLeave={() => dm.bulkSetStatus("onleave", t("On-Leave"))}
                      onSetInactive={() => dm.bulkSetStatus("inactive", t("Inactive"))}
                      onExport={dm.bulkExport}
                      onClear={dm.clearSelection}
                    />
                  )}

                  {dm.view === "table" ? (
                    <DriverTable
                      drivers={dm.pageItems}
                      sel={dm.sel}
                      allSelected={dm.allSelected}
                      onToggleSelectAll={dm.toggleSelectAll}
                      onToggleSelect={dm.toggleSelect}
                      onRowClick={dm.openDriver}
                      onViewClick={dm.openDriverView}
                      onToggleActive={dm.toggleDriverActive}
                      onAssignClick={dm.viewAssignment}
                      isColumnVisible={dm.isColumnVisible}
                    />
                  ) : (
                    <DriverGrid drivers={dm.pageItems} onCardClick={dm.openDriver} />
                  )}

                  <Pagination
                    currentPage={dm.currentPage}
                    totalPages={dm.totalPages}
                    filteredCount={dm.filteredCount}
                    pageSize={dm.pageSize}
                    onPrev={dm.prevPage}
                    onNext={dm.nextPage}
                    onGoTo={dm.goToPage}
                  />
                </>
              )}
            </>
          )}
        </div>
      </main>

      <InvitePortalModal vm={dm} />
      <Toast message={dm.toast} />
    </div>
  )
}
