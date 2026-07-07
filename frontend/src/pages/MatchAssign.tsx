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
import { requestSummary } from "@/lib/mock-data/match-assign"

export function MatchAssign() {
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const ma = useMatchAssign()

  return (
    <div className="relative flex min-h-screen bg-[#f4f6f8]">
      <Sidebar
        navOpen={navOpen}
        onClose={closeNav}
        onPlaceholderClick={() => ma.showToast("▸ Navigating…")}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <MatchTopBar onToggleNav={toggleNav} rerunning={ma.rerunning} onRerun={ma.onRerun} />

        <div className="flex w-full max-w-[1480px] flex-col gap-4 p-4 sm:p-5 sm:px-6 sm:pb-10">
          <RequestSummaryCard open={ma.summaryOpen} onToggle={ma.toggleSummary} onEdit={ma.onEditReq} />

          <div className="grid grid-cols-1 items-start gap-4 min-[1080px]:grid-cols-[minmax(0,1fr)_340px]">
            <div className="flex min-w-0 flex-col gap-3.5">
              <SortRow shownCount={ma.recs.length} sort={ma.sort} onSortChange={ma.setSort} />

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
              />
            </div>

            <div className="min-w-0 min-[1080px]:sticky min-[1080px]:top-[78px]">
              <ContextPanel tab={ma.tab} onTabChange={ma.setTab} excluded={ma.excluded} />
            </div>
          </div>
        </div>
      </main>

      {ma.drawerRec && <DetailsDrawer rec={ma.drawerRec} onClose={ma.closeDrawer} onConfirm={() => ma.drawerConfirm(ma.drawerRec!)} />}

      {ma.modalSel && (
        <ConfirmModal
          sel={ma.modalSel}
          stage={ma.modalStage}
          pickup={requestSummary.pickup}
          drop={requestSummary.drop}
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
