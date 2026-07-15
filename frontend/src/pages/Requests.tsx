import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Sidebar } from "@/components/shell/Sidebar"
import { Toast } from "@/components/shell/Toast"
import { RequestsTopBar } from "@/components/requests/RequestsTopBar"
import { StatusTabs } from "@/components/requests/StatusTabs"
import { InProgressSubfilter } from "@/components/requests/InProgressSubfilter"
import { FilterRow } from "@/components/requests/FilterRow"
import { BulkActionBar } from "@/components/requests/BulkActionBar"
import { RequestsTable } from "@/components/requests/RequestsTable"
import { RequestDetail } from "@/components/requests/RequestDetail"
import { EmptyState } from "@/components/requests/EmptyState"
import { BulkMatchModal } from "@/components/requests/BulkMatchModal"
import { Pagination } from "@/components/vehicle-master/Pagination"
import { useMobileNav } from "@/hooks/useMobileNav"
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse"
import { useRequests } from "@/hooks/useRequests"

export function Requests() {
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const rq = useRequests()
  const location = useLocation()
  const { t } = useTranslation("requests")

  useEffect(() => {
    const state = location.state as { presetSearch?: string; presetTab?: "pending" } | null
    if (state?.presetSearch) rq.onSearchChange(state.presetSearch)
    if (state?.presetTab) rq.setTab(state.presetTab)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="relative flex min-h-screen bg-[var(--surface-page)]">
      <Sidebar
        navOpen={navOpen}
        onClose={closeNav}
        onPlaceholderClick={() => rq.showToast(t("▸ Navigating…"))}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <RequestsTopBar
          total={rq.total}
          pendingCount={rq.pendingCount}
          search={rq.search}
          onSearchChange={rq.onSearchChange}
          onToggleNav={toggleNav}
          onExport={rq.onExport}
          loading={rq.loading}
          onRefresh={rq.reload}
        />

        {rq.selectedRequest ? (
          <div className="m-4 mb-6 sm:mx-6 sm:mb-7.5">
            <RequestDetail
              request={rq.selectedRequest}
              detail={rq.requestDetail}
              detailLoading={rq.detailLoading}
              onClose={rq.closeRequestDetail}
              onFindMatch={rq.onFindMatch}
              onEdit={rq.onEdit}
              onDuplicate={rq.onDuplicate}
              onCancel={rq.cancelRequest}
              onDelete={rq.onDelete}
            />
          </div>
        ) : (
          <>
            <StatusTabs tab={rq.tab} onTabChange={rq.setTab} total={rq.total} counts={rq.statusCounts} />

            {rq.loading ? (
              <div className="m-4 mb-6 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[13px] text-[var(--text-subtle)] sm:mx-6 sm:mb-7.5">
                {t("Loading requests…")}
              </div>
            ) : rq.error ? (
              <div className="m-4 mb-6 rounded-[14px] border border-[var(--status-red-bg)] bg-[var(--status-red-bg)] p-12 text-center text-[13px] text-[var(--status-red-fg)] sm:mx-6 sm:mb-7.5">
                {rq.error}
              </div>
            ) : (
              <>
                {rq.tab === "inprogress" && <InProgressSubfilter inProg={rq.inProg} onChange={rq.setInProg} />}

                {rq.selectedCount > 0 ? (
                  <BulkActionBar
                    selectedCount={rq.selectedCount}
                    onClearSelection={rq.clearSelection}
                    onExport={rq.bulkExport}
                    onCancel={rq.bulkCancel}
                    onMatch={rq.runBulkMatch}
                  />
                ) : (
                  <FilterRow
                    fPriority={rq.fPriority}
                    onFPriority={rq.onFPriority}
                    fCategory={rq.fCategory}
                    onFCategory={rq.onFCategory}
                    fDate={rq.fDate}
                    onFDate={rq.onFDate}
                    fType={rq.fType}
                    onFType={rq.onFType}
                    hasActiveFilters={rq.hasActiveFilters}
                    onClearFilters={rq.clearFilters}
                    columns={rq.columns}
                    isColumnVisible={rq.isColumnVisible}
                    onToggleColumn={rq.toggleColumn}
                    onResetColumns={rq.resetColumns}
                  />
                )}

                <div className="m-4 mb-6 sm:mx-6 sm:mb-7.5">
                  {rq.filteredTotal > 0 ? (
                    <>
                      <RequestsTable
                        rows={rq.pageItems}
                        sel={rq.sel}
                        allSelected={rq.allSelected}
                        someSelected={rq.someSelected}
                        onToggleSelectAll={rq.toggleSelectAll}
                        onToggleSelect={rq.toggleSelect}
                        onRowClick={rq.onRowClick}
                        onVehicleClick={rq.onVehicleClick}
                        onDelete={rq.onDelete}
                        isColumnVisible={rq.isColumnVisible}
                      />
                      <div className="mt-3.5">
                        <Pagination
                          currentPage={rq.currentPage}
                          totalPages={rq.totalPages}
                          filteredCount={rq.filteredTotal}
                          pageSize={rq.pageSize}
                          onPrev={rq.prevPage}
                          onNext={rq.nextPage}
                          onGoTo={rq.goToPage}
                        />
                      </div>
                    </>
                  ) : (
                    <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)]">
                      <EmptyState tab={rq.tab} hasActiveFilters={rq.hasActiveFilters} />
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </main>

      {rq.bulkModalOpen && (
        <BulkMatchModal
          stage={rq.bulkStage}
          n={rq.bulkN}
          results={rq.bulkResults}
          onBackdropClick={rq.onBulkModalBackdrop}
          onClose={rq.closeBulkModal}
          onReviewManually={rq.onReviewNeedsManual}
        />
      )}

      <Toast message={rq.toast} />
    </div>
  )
}
