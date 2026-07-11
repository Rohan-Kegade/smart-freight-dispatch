import { Inbox, Plus } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import type { RequestStatus } from "@/types/request"

interface EmptyStateProps {
  tab: RequestStatus | "all"
  hasActiveFilters: boolean
}

export function EmptyState({ tab, hasActiveFilters }: EmptyStateProps) {
  const navigate = useNavigate()
  const { t } = useTranslation("requests")

  let title = "No requests found"
  let sub = "Try adjusting your filters or search terms."
  let showCta = true

  if (tab === "pending") {
    title = "All caught up!"
    sub = "No requests are waiting to be matched right now. New ad-hoc requests will appear here."
    showCta = false
  } else if (tab === "draft") {
    title = "No drafts"
    sub = "Incomplete requests you save will show up here."
  } else if (hasActiveFilters) {
    title = "No matching requests"
    sub = "No requests match the current filters. Clear them to see everything."
  }

  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <div className="flex size-[62px] items-center justify-center rounded-2xl bg-[var(--border-subtle)] text-[var(--text-muted)]">
        <Inbox className="size-[30px]" strokeWidth={1.6} />
      </div>
      <div className="mt-3.5 text-base font-extrabold tracking-tight">{t(title)}</div>
      <div className="mt-[5px] max-w-[340px] text-[13px] leading-relaxed text-[var(--text-subtle)]">{t(sub)}</div>
      {showCta && (
        <button
          onClick={() => navigate("/requests/new")}
          className="mt-4.5 inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--status-blue-dot)] px-[18px] py-[11px] text-sm font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)]"
        >
          <Plus className="size-4" strokeWidth={2.4} />
          {t("New Request")}
        </button>
      )}
    </div>
  )
}
