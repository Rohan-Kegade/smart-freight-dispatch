import { useTranslation } from "react-i18next"
import { Sidebar } from "@/components/shell/Sidebar"
import { Toast } from "@/components/shell/Toast"
import { FleetYardTopBar } from "@/components/fleet-yard/FleetYardTopBar"
import { FleetYardFilters } from "@/components/fleet-yard/FleetYardFilters"
import { FleetYardScene } from "@/components/fleet-yard/FleetYardScene"
import { useMobileNav } from "@/hooks/useMobileNav"
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse"
import { useFleetYard } from "@/hooks/useFleetYard"

export function FleetYard() {
  const { t } = useTranslation("fleetYard")
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const { collapsed, toggleCollapsed } = useSidebarCollapse()
  const fy = useFleetYard()

  return (
    <div className="relative flex min-h-screen bg-[var(--surface-page)]">
      <Sidebar navOpen={navOpen} onClose={closeNav} onPlaceholderClick={(label) => fy.showToast(label)} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />

      <main className="flex min-w-0 flex-1 flex-col">
        <FleetYardTopBar totalCount={fy.vehicles.length} counts={fy.counts} loading={fy.loading} onToggleNav={toggleNav} onRefresh={fy.reload} />

        <div className="flex w-full flex-1 flex-col gap-3.5 p-3.5 sm:p-[18px] sm:px-[26px]">
          {fy.loading ? (
            <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[13px] text-[var(--text-subtle)]">{t("Loading the yard…")}</div>
          ) : fy.error ? (
            <div className="rounded-[14px] border border-[var(--status-red-bg)] bg-[var(--status-red-bg)] p-12 text-center text-[13px] text-[var(--status-red-fg)]">{fy.error}</div>
          ) : (
            <>
              <FleetYardFilters typeFilter={fy.typeFilter} onToggleType={fy.toggleType} statusFilter={fy.statusFilter} onToggleStatus={fy.toggleStatus} />
              <p className="m-0 text-[12px] text-[var(--text-subtle)]">{t("Drag a vehicle onto the road to dispatch it, or back into the yard to mark it returned. Click any truck or driver for details.")}</p>
              <div className="min-h-[540px] flex-1">
                <FleetYardScene fy={fy} />
              </div>
            </>
          )}
        </div>
      </main>

      <Toast message={fy.toast} />
    </div>
  )
}
