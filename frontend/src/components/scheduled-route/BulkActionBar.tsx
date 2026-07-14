import { useTranslation } from "react-i18next"
import { ExportMenu } from "@/components/shell/ExportMenu"
import type { ExportFormat } from "@/types/common"

interface BulkActionBarProps {
  selCount: number
  onPause: () => void
  onReactivate: () => void
  onEnd: () => void
  onExport: (format: ExportFormat) => void
  onClear: () => void
}

export function BulkActionBar({ selCount, onPause, onReactivate, onEnd, onExport, onClear }: BulkActionBarProps) {
  const { t } = useTranslation("contracts")
  const btnClass =
    "rounded-lg border border-white/[.18] bg-white/[.06] px-[11px] py-1.5 text-[12.5px] font-semibold text-[#e2e8f0] transition-colors hover:bg-white/[.14]"

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-[var(--pill-dark-bg)] px-4 py-[11px] text-[#e2e8f0] dark:border dark:border-white/10">
      <span className="text-[13px] font-bold">{t("{{count}} selected", { count: selCount })}</span>
      <span className="h-[18px] w-px bg-white/15" />
      <button onClick={onPause} className={btnClass}>
        {t("Pause Route")}
      </button>
      <button onClick={onReactivate} className={btnClass}>
        {t("Reactivate")}
      </button>
      <button onClick={onEnd} className={btnClass}>
        {t("End Route")}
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
