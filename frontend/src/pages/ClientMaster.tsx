import { useTranslation } from "react-i18next"
import { Sidebar } from "@/components/shell/Sidebar"
import { Toast } from "@/components/shell/Toast"
import { ClientTopBar } from "@/components/client-master/ClientTopBar"
import { FilterRow } from "@/components/client-master/FilterRow"
import { BulkActionBar } from "@/components/client-master/BulkActionBar"
import { ClientTable } from "@/components/client-master/ClientTable"
import { Pagination } from "@/components/vehicle-master/Pagination"
import { ClientDrawer } from "@/components/client-master/ClientDrawer"
import { AddClientModal } from "@/components/client-master/AddClientModal"
import { ClientDetailView } from "@/components/client-master/ClientDetailView"
import { useMobileNav } from "@/hooks/useMobileNav"
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse"
import { useClientMaster } from "@/hooks/useClientMaster"

export function ClientMaster() {
  const { t } = useTranslation("clients")
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const cm = useClientMaster()

  return (
    <div className="relative flex min-h-screen bg-[var(--surface-page)]">
      <Sidebar
        navOpen={navOpen}
        onClose={closeNav}
        onPlaceholderClick={() => cm.showToast(t("▸ Navigating…"))}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <ClientTopBar
          totalCount={cm.totalCount}
          activeCount={cm.activeCount}
          search={cm.search}
          onSearchChange={cm.onSearchChange}
          onToggleNav={toggleNav}
          onExport={cm.exportAll}
          onAdd={cm.openAddModal}
          loading={cm.loading}
          onRefresh={cm.reload}
        />

        <div className="flex w-full flex-col gap-3.5 p-3.5 sm:p-[18px] sm:px-[26px]">
          {cm.viewClient ? (
            <ClientDetailView
              client={cm.viewClient}
              stats={cm.statsById.get(cm.viewClient.id)}
              onBack={cm.closeClientView}
              onEdit={() => {
                if (!cm.viewClient) return
                cm.closeClientView()
                cm.openClient(cm.viewClient)
              }}
              onToggleActive={cm.toggleActive}
              onDelete={cm.deleteClient}
            />
          ) : cm.drawerOpen ? (
            <ClientDrawer cm={cm} />
          ) : (
            <>
              <FilterRow
                search={cm.search}
                onSearchChange={cm.onSearchChange}
                fType={cm.fType}
                onTypeFilterChange={cm.onTypeFilterChange}
                fStatus={cm.fStatus}
                onStatusFilterChange={cm.onStatusFilterChange}
                hasActiveFilters={cm.hasActiveFilters}
                onClearFilters={cm.clearFilters}
                columns={cm.columns}
                isColumnVisible={cm.isColumnVisible}
                onToggleColumn={cm.toggleColumn}
                onResetColumns={cm.resetColumns}
              />

              {cm.loading ? (
                <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[13px] text-[var(--text-subtle)]">{t("Loading clients…")}</div>
              ) : cm.error ? (
                <div className="rounded-[14px] border border-[var(--status-red-bg)] bg-[var(--status-red-bg)] p-12 text-center text-[13px] text-[var(--status-red-fg)]">{cm.error}</div>
              ) : (
                <>
                  {cm.selCount > 0 && (
                    <BulkActionBar
                      selCount={cm.selCount}
                      onSetActive={() => cm.bulkSetStatus("active", t("Active"))}
                      onSetInactive={() => cm.bulkSetStatus("inactive", t("Inactive"))}
                      onExport={cm.bulkExport}
                      onClear={cm.clearSelection}
                    />
                  )}

                  <ClientTable
                    clients={cm.pageItems}
                    statsById={cm.statsById}
                    sel={cm.sel}
                    allSelected={cm.allSelected}
                    onToggleSelectAll={cm.toggleSelectAll}
                    onToggleSelect={cm.toggleSelect}
                    onRowClick={cm.openClient}
                    onViewClick={cm.openClientView}
                    onToggleActive={cm.toggleActive}
                    isColumnVisible={cm.isColumnVisible}
                  />

                  <Pagination
                    currentPage={cm.currentPage}
                    totalPages={cm.totalPages}
                    filteredCount={cm.filteredCount}
                    pageSize={cm.pageSize}
                    onPrev={cm.prevPage}
                    onNext={cm.nextPage}
                    onGoTo={cm.goToPage}
                  />
                </>
              )}
            </>
          )}
        </div>
      </main>

      <AddClientModal open={cm.addModalOpen} onClose={cm.closeAddModal} onCreated={cm.onClientCreated} />
      <Toast message={cm.toast} />
    </div>
  )
}
