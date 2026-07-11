import { Sparkles } from "lucide-react"
import { useTranslation } from "react-i18next"

interface BulkActionBarProps {
  selectedCount: number
  onClearSelection: () => void
  onExport: () => void
  onCancel: () => void
  onMatch: () => void
}

export function BulkActionBar({ selectedCount, onClearSelection, onExport, onCancel, onMatch }: BulkActionBarProps) {
  const { t } = useTranslation("requests")
  return (
    <div className="mx-4 mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--pill-dark-bg)] px-4 py-[11px] text-[#e2e8f0] sm:mx-6 dark:border dark:border-white/10">
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <span className="text-[13.5px] font-bold text-white">{t("{{count}} selected", { count: selectedCount })}</span>
        <button onClick={onClearSelection} className="text-[12.5px] font-bold text-[#cbd5e1]">
          {t("Clear selection")}
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={onExport}
          className="rounded-lg border border-white/20 bg-transparent px-[13px] py-2 text-[12.5px] font-bold text-[#e2e8f0]"
        >
          {t("Export selected")}
        </button>
        <button
          onClick={onCancel}
          className="rounded-lg border border-[#f87171]/40 bg-transparent px-[13px] py-2 text-[12.5px] font-bold text-[#fca5a5]"
        >
          {t("Cancel selected")}
        </button>
        <button
          onClick={onMatch}
          className="inline-flex items-center gap-1.5 rounded-lg border-none bg-[#2563eb] px-3.5 py-2 text-[12.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.4)]"
        >
          <Sparkles className="size-4" strokeWidth={2} />
          {t("Find matches for selected")}
        </button>
      </div>
    </div>
  )
}
