import { Menu, Plus, RotateCw, Search } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { ExportMenu } from "@/components/shell/ExportMenu"
import type { ExportFormat } from "@/types/common"

interface VehicleTopBarProps {
  totalCount: number
  complianceRiskCount: number
  search: string
  onSearchChange: (value: string) => void
  onToggleNav: () => void
  onExport: (format: ExportFormat) => void
  onAdd: () => void
  loading: boolean
  onRefresh: () => void
}

export function VehicleTopBar({
  totalCount,
  complianceRiskCount,
  search,
  onSearchChange,
  onToggleNav,
  onExport,
  onAdd,
  loading,
  onRefresh,
}: VehicleTopBarProps) {
  const { t } = useTranslation("fleet")
  const { t: tc } = useTranslation("common")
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
          <h1 className="m-0 text-xl leading-tight font-extrabold tracking-tight">{t("Fleet")}</h1>
          <div className="mt-[3px] hidden text-[12.5px] font-medium text-[var(--text-subtle)] sm:block">
            <span className="font-mono font-semibold text-[var(--text-body)]">{totalCount}</span> {t("vehicles")} ·{" "}
            <span className="font-semibold text-[var(--status-red-fg)]">{complianceRiskCount}</span> {t("need compliance attention")}
          </div>
        </div>
      </div>

      <div className="flex flex-shrink-0 items-center gap-2.5">
        <div className="hidden w-[260px] items-center gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2.5 min-[900px]:flex">
          <Search className="size-4 flex-shrink-0 text-[var(--text-subtle)]" strokeWidth={2} />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("Search vehicle no. or model…")}
            className="w-full border-none bg-transparent text-[13.5px] text-[var(--text-heading)] outline-none"
          />
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          title={tc("refresh")}
          className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:border-[var(--border-default)] hover:bg-[var(--surface-page)] disabled:opacity-60"
        >
          <RotateCw className={loading ? "size-4 animate-spin" : "size-4"} strokeWidth={2} />
        </button>
        <ExportMenu
          onExportCsv={() => onExport("csv")}
          onExportXlsx={() => onExport("xlsx")}
          renderTrigger={({ onClick }) => (
            <button
              onClick={onClick}
              title={tc("export")}
              className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:border-[var(--border-default)] hover:bg-[var(--surface-page)]"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3v12" />
                <path d="M8 11l4 4 4-4" />
                <path d="M5 21h14" />
              </svg>
            </button>
          )}
        />
        <Button
          onClick={onAdd}
          className="gap-1.5 rounded-[10px] bg-[var(--status-blue-dot)] px-2.5 text-sm font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:bg-[var(--status-blue-dot)] hover:brightness-110 sm:px-4"
        >
          <Plus className="size-[17px]" strokeWidth={2.4} />
          <span className="hidden sm:inline">{t("Add Vehicle")}</span>
        </Button>
      </div>
    </header>
  )
}
