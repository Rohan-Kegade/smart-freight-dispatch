import { SearchCheck } from "lucide-react"
import { useTranslation } from "react-i18next"

interface ActionBarProps {
  savedCount: number
  saving?: boolean
  onViewAll: () => void
  onSaveDraft: () => void
  onSaveLater: () => void
  onSaveMatch: () => void
}

export function ActionBar({ savedCount, saving, onViewAll, onSaveDraft, onSaveLater, onSaveMatch }: ActionBarProps) {
  const { t } = useTranslation("requests")
  return (
    <div className="sticky bottom-0 z-40 flex flex-wrap items-center justify-between gap-3.5 border-t border-[var(--border-subtle)] bg-[var(--surface-card)]/[.94] px-4 py-3 shadow-[0_-4px_20px_rgba(16,24,40,.05)] backdrop-blur-md sm:px-6">
      <div className="hidden items-center gap-2 min-[620px]:inline-flex">
        <span className="font-mono text-[15px] font-bold text-[var(--status-blue-dot)]">{savedCount}</span>
        <span className="text-[12.5px] font-semibold text-[var(--text-muted)]">{t("saved this session")}</span>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault()
            onViewAll()
          }}
          className="text-[12.5px] font-bold"
        >
          {t("View all")}
        </a>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-[9px]">
        <button
          onClick={onSaveDraft}
          disabled={saving}
          className="rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-[15px] py-2.5 text-[13.5px] font-bold text-[var(--text-body)] hover:border-[var(--status-grey-light-dot)] hover:bg-[var(--surface-page)] disabled:opacity-60"
        >
          {t("Save as Draft")}
        </button>
        <button
          onClick={onSaveLater}
          disabled={saving}
          className="rounded-[10px] border border-[var(--status-blue-dot)] bg-[var(--status-blue-bg)] px-[15px] py-2.5 text-[13.5px] font-bold text-[var(--status-blue-fg)] hover:bg-[var(--status-blue-bg)] disabled:opacity-60"
        >
          {t("Save for Later")}
        </button>
        <button
          onClick={onSaveMatch}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-[10px] border-none bg-[var(--status-blue-dot)] px-[17px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:opacity-60"
        >
          <SearchCheck className="size-4" strokeWidth={2} />
          <span className="hidden sm:inline">{t("Save & Find Match Now")}</span>
        </button>
      </div>
    </div>
  )
}
