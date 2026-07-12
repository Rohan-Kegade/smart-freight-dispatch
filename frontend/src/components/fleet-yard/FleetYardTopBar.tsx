import { Menu, RotateCw } from "lucide-react"
import { useTranslation } from "react-i18next"

interface FleetYardTopBarProps {
  totalCount: number
  counts: { parked: number; road: number; maintenance: number }
  loading: boolean
  onToggleNav: () => void
  onRefresh: () => void
}

export function FleetYardTopBar({ totalCount, counts, loading, onToggleNav, onRefresh }: FleetYardTopBarProps) {
  const { t } = useTranslation("fleetYard")

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between gap-3.5 border-b border-[var(--border-subtle)] bg-[var(--surface-page)]/90 px-4 py-3 backdrop-blur-md sm:px-[26px] sm:py-3.5">
      <div className="flex min-w-0 items-center gap-3.5">
        <button
          onClick={onToggleNav}
          className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)] sm:hidden"
        >
          <Menu className="size-5" strokeWidth={2} />
        </button>
        <div className="min-w-0">
          <h1 className="m-0 text-xl leading-tight font-extrabold tracking-tight">{t("Fleet Yard")}</h1>
          <div className="mt-[3px] hidden items-center gap-1.5 text-[12.5px] font-medium text-[var(--text-subtle)] sm:flex">
            <span className="font-mono font-semibold text-[var(--text-body)]">{totalCount}</span> {t("vehicles")} ·{" "}
            <span className="inline-flex items-center gap-1">
              <span className="size-[7px] rounded-full" style={{ background: "var(--status-green-dot)" }} />
              <span className="font-semibold text-[var(--status-green-fg)]">{counts.parked}</span> {t("parked")}
            </span>{" "}
            ·{" "}
            <span className="inline-flex items-center gap-1">
              <span className="size-[7px] rounded-full" style={{ background: "var(--status-blue-dot)" }} />
              <span className="font-semibold text-[var(--status-blue-fg)]">{counts.road}</span> {t("on the road")}
            </span>{" "}
            ·{" "}
            <span className="inline-flex items-center gap-1">
              <span className="size-[7px] rounded-full" style={{ background: "var(--status-amber-dot)" }} />
              <span className="font-semibold text-[var(--status-amber-fg)]">{counts.maintenance}</span> {t("in maintenance")}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-shrink-0 items-center gap-2.5">
        <button
          onClick={onRefresh}
          disabled={loading}
          title={t("Refresh")}
          className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:border-[var(--border-default)] hover:bg-[var(--surface-page)] disabled:opacity-60"
        >
          <RotateCw className={loading ? "size-4 animate-spin" : "size-4"} strokeWidth={2} />
        </button>
      </div>
    </header>
  )
}
