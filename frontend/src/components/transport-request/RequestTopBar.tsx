import { Menu } from "lucide-react"
import { useTranslation } from "react-i18next"

interface RequestTopBarProps {
  onToggleNav: () => void
  isEditing?: boolean
}

export function RequestTopBar({ onToggleNav, isEditing }: RequestTopBarProps) {
  const { t } = useTranslation("requests")
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between gap-3.5 border-b border-[var(--border-subtle)] bg-[var(--surface-page)]/[.92] px-4 py-3 backdrop-blur-md sm:px-6 sm:py-[13px]">
      <div className="flex min-w-0 items-center gap-3.5">
        <button
          onClick={onToggleNav}
          className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)] sm:hidden"
        >
          <Menu className="size-5" strokeWidth={2} />
        </button>
        <div className="min-w-0">
          <h1 className="m-0 text-xl leading-tight font-extrabold tracking-tight">{isEditing ? t("Edit Transport Request") : t("New Transport Request")}</h1>
          <div className="mt-[3px] hidden text-[12.5px] font-medium text-[var(--text-subtle)] sm:block">
            {isEditing ? t("Update this request · draft/pending only") : t("Log an ad-hoc cargo request · West Zone dispatch")}
          </div>
        </div>
      </div>
    </header>
  )
}
