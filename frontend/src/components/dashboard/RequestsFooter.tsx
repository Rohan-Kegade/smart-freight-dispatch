import { Clock } from "lucide-react"
import { useTranslation } from "react-i18next"

interface RequestsFooterProps {
  onTimeCount: number
  delayedCount: number
  onOntime: () => void
  onDelayed: () => void
}

export function RequestsFooter({ onTimeCount, delayedCount, onOntime, onDelayed }: RequestsFooterProps) {
  const { t } = useTranslation("dashboard")
  return (
    <div className="mt-3 flex items-center gap-2 border-t border-dashed border-[var(--border-subtle)] pt-3 text-xs">
      <span className="font-medium text-[var(--text-subtle)]">{t("In-progress:")}</span>
      <button
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          onOntime()
        }}
        className="inline-flex items-center gap-1.5 rounded-md bg-[var(--status-green-bg)] px-2 py-[3px] text-xs font-semibold text-[var(--status-green-fg)]"
      >
        <span className="size-1.5 rounded-full bg-[var(--status-green-dot)]" />
        {t("{{count}} on-time", { count: onTimeCount })}
      </button>
      <button
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          onDelayed()
        }}
        className="inline-flex items-center gap-1.5 rounded-md border border-[var(--status-red-bg)] bg-[var(--status-red-bg)] px-2 py-[3px] text-xs font-bold text-[var(--status-red-fg)] transition-colors hover:bg-[var(--status-red-bg)]"
      >
        <Clock className="size-3" strokeWidth={2.2} />
        {t("{{count}} delayed", { count: delayedCount })}
      </button>
    </div>
  )
}
