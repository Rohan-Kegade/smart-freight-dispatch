import { Menu, RotateCw } from "lucide-react"
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"

interface MatchTopBarProps {
  onToggleNav: () => void
  rerunning: boolean
  onRerun: () => void
}

export function MatchTopBar({ onToggleNav, rerunning, onRerun }: MatchTopBarProps) {
  const { t } = useTranslation("matchAssign")
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between gap-3.5 border-b border-[var(--border-subtle)] bg-[var(--surface-page)]/[.92] px-4 py-2.5 backdrop-blur-md sm:px-6 sm:py-3">
      <div className="flex min-w-0 items-center gap-3.5">
        <button
          onClick={onToggleNav}
          className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)] sm:hidden"
        >
          <Menu className="size-5" strokeWidth={2} />
        </button>
        <div className="min-w-0">
          <div className="hidden items-center gap-[7px] text-xs font-semibold text-[var(--text-subtle)] sm:flex">
            <Link to="/requests">{t("Requests")}</Link>
            <span className="text-[var(--status-grey-light-dot)]">/</span>
            <span className="font-mono text-[var(--text-subtle)]">REQ-1042</span>
            <span className="text-[var(--status-grey-light-dot)]">/</span>
            <span className="font-semibold text-[var(--text-muted)]">{t("Match & Assign")}</span>
          </div>
          <div className="mt-[3px] flex items-center gap-2.5">
            <h1 className="m-0 text-xl leading-tight font-extrabold tracking-tight">{t("Find Best Match")}</h1>
            <span className="inline-flex items-center gap-[5px] rounded-full bg-[var(--status-amber-bg)] px-2.5 py-[3px] text-[11.5px] font-bold text-[var(--status-amber-fg)]">
              <span className="size-1.5 flex-shrink-0 rounded-full bg-[var(--status-amber-dot)]" />
              {t("Urgent")}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-shrink-0 items-center gap-2.5">
        <span className="hidden items-center gap-1.5 rounded-full bg-[var(--status-amber-bg)] px-3 py-[7px] text-xs font-bold text-[var(--status-amber-fg)] min-[520px]:inline-flex">
          <span className="size-1.5 flex-shrink-0 rounded-full bg-[var(--status-amber-dot)]" />
          {t("Pending Match")}
        </span>
        <button
          onClick={onRerun}
          className="inline-flex items-center gap-[7px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-2.5 text-[13px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
        >
          {rerunning ? (
            <span className="size-[15px] flex-shrink-0 animate-spin rounded-full border-2 border-[var(--border-default)] border-t-[#475467]" />
          ) : (
            <RotateCw className="size-4" strokeWidth={2} />
          )}
          <span className="hidden sm:inline">{rerunning ? t("Re-running…") : t("Re-run matching")}</span>
        </button>
      </div>
    </header>
  )
}
