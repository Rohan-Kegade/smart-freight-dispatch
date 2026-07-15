import { useTranslation } from "react-i18next"
import { Sidebar } from "@/components/shell/Sidebar"
import { Toast } from "@/components/shell/Toast"
import { MatchTopBar } from "@/components/match-assign/MatchTopBar"
import { RequestSummaryCard } from "@/components/match-assign/RequestSummaryCard"
import { SortRow } from "@/components/match-assign/SortRow"
import { RecommendationCard } from "@/components/match-assign/RecommendationCard"
import { ManualOverrideCard } from "@/components/match-assign/ManualOverrideCard"
import { ContextPanel } from "@/components/match-assign/ContextPanel"
import { DetailsDrawer } from "@/components/match-assign/DetailsDrawer"
import { ConfirmModal } from "@/components/match-assign/ConfirmModal"
import { useMobileNav } from "@/hooks/useMobileNav"
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse"
import { useMatchAssign } from "@/hooks/useMatchAssign"

export function MatchAssign() {
  const { t } = useTranslation("matchAssign")
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const ma = useMatchAssign()

  return (
    <div className="relative flex min-h-screen bg-[var(--surface-page)]">
      <Sidebar
        navOpen={navOpen}
        onClose={closeNav}
        onPlaceholderClick={() => ma.showToast(t("▸ Navigating…"))}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <MatchTopBar onToggleNav={toggleNav} rerunning={ma.rerunning} onRerun={ma.onRerun} />

        <div className="flex w-full flex-col gap-4 p-4 sm:p-5 sm:px-6 sm:pb-10">
          {ma.loading ? (
            <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[13px] text-[var(--text-subtle)]">
              {t("Loading request and running the matching engine…")}
            </div>
          ) : ma.error ? (
            <div className="rounded-[14px] border border-[var(--status-red-bg)] bg-[var(--status-red-bg)] p-12 text-center text-[13px] text-[var(--status-red-fg)]">
              {ma.error}
            </div>
          ) : (
            ma.summary && (
              <>
                <RequestSummaryCard summary={ma.summary} open={ma.summaryOpen} onToggle={ma.toggleSummary} onEdit={ma.onEditReq} />

                <div className="grid grid-cols-1 items-start gap-4 min-[1080px]:grid-cols-[minmax(0,1fr)_340px]">
                  <div className="flex min-w-0 flex-col gap-3.5">
                    <SortRow shownCount={ma.recs.length} sort={ma.sort} onSortChange={ma.setSort} />

                    {ma.recs.length === 0 && (
                      <div className="rounded-[14px] border border-dashed border-[var(--border-default)] bg-[var(--surface-card)] p-8 text-center text-[13px] text-[var(--text-subtle)]">
                        {t("No available vehicle/driver pair matched this request — check the exclusions panel or search manually below.")}
                      </div>
                    )}

                    {ma.recs.map((r, i) => (
                      <RecommendationCard
                        key={r.id}
                        rec={r}
                        isTop={ma.sort === "best" && i === 0}
                        breakdownOpen={!!ma.breakdowns[r.id]}
                        onToggleBreakdown={() => ma.toggleBreakdown(r.id)}
                        onConfirm={() => ma.confirmRecommendation(r)}
                        onDetails={() => ma.openDrawer(r.id)}
                      />
                    ))}

                    <ManualOverrideCard
                      open={ma.overrideOpen}
                      onToggle={ma.toggleOverride}
                      ov={ma.ov}
                      onOvField={ma.setOvField}
                      onConfirm={ma.onOverrideConfirm}
                      vehicleOptions={ma.vehicleOptions}
                      driverOptions={ma.driverOptions}
                    />
                  </div>

                  <div className="min-w-0 min-[1080px]:sticky min-[1080px]:top-[78px]">
                    <ContextPanel tab={ma.tab} onTabChange={ma.setTab} excluded={ma.excluded} summary={ma.summary} recs={ma.recs} />
                  </div>
                </div>
              </>
            )
          )}
        </div>
      </main>

      {ma.drawerRec && <DetailsDrawer rec={ma.drawerRec} onClose={ma.closeDrawer} onConfirm={() => ma.drawerConfirm(ma.drawerRec!)} />}

      {ma.modalSel && ma.summary && (
        <ConfirmModal
          sel={ma.modalSel}
          stage={ma.modalStage}
          reqId={ma.summary.reqId}
          clientName={ma.summary.client}
          pickup={ma.summary.pickup}
          drop={ma.summary.drop}
          notifyDriver={ma.notifyDriver}
          notifyClient={ma.notifyClient}
          onToggleNotifyDriver={ma.toggleNotifyDriver}
          onToggleNotifyClient={ma.toggleNotifyClient}
          onClose={ma.closeModal}
          onConfirm={ma.onFinalConfirm}
        />
      )}

      <Toast message={ma.toast} />
    </div>
  )
}
