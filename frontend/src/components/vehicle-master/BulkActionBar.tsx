import { useTranslation } from "react-i18next"
import { ExportMenu } from "@/components/shell/ExportMenu"
import type { ExportFormat } from "@/types/common"

interface BulkActionBarProps {
  selCount: number
  onSetIdle: () => void
  onSetMaintenance: () => void
  onSetInactive: () => void
  onExport: (format: ExportFormat) => void
  onClear: () => void
}

export function BulkActionBar({
  selCount,
  onSetIdle,
  onSetMaintenance,
  onSetInactive,
  onExport,
  onClear,
}: BulkActionBarProps) {
  const { t } = useTranslation("fleet")
  const btnClass =
    "rounded-lg border border-white/[.18] bg-white/[.06] px-[11px] py-1.5 text-[12.5px] font-semibold text-[#e2e8f0] transition-colors hover:bg-white/[.14]"

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-[var(--pill-dark-bg)] px-4 py-[11px] text-[#e2e8f0] dark:border dark:border-white/10">
      <span className="text-[13px] font-bold">{t("{{count}} selected", { count: selCount })}</span>
      <span className="h-[18px] w-px bg-white/15" />
      <span className="text-xs text-[#9aa6b8]">{t("Set status:")}</span>
      <button onClick={onSetIdle} className={btnClass}>
        {t("Idle")}
      </button>
      <button onClick={onSetMaintenance} className={btnClass}>
        {t("Maintenance")}
      </button>
      <button onClick={onSetInactive} className={btnClass}>
        {t("Inactive")}
      </button>
      <span className="h-[18px] w-px bg-white/15" />
      <ExportMenu
        onExportCsv={() => onExport("csv")}
        onExportXlsx={() => onExport("xlsx")}
        renderTrigger={({ onClick }) => (
          <button onClick={onClick} className={btnClass}>
            {t("Export selected")}
          </button>
        )}
      />
      <div className="flex-1" />
      <button onClick={onClear} className="border-none bg-transparent text-[12.5px] font-semibold text-[#9aa6b8]">
        {t("Clear")}
      </button>
    </div>
  )
}
