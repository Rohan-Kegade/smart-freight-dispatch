import { ChevronDown } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { feedItemTypeLabel } from "@/lib/notification-utils"
import type { ReadFilter } from "@/hooks/useNotifications"
import type { FeedItemType, Severity } from "@/types/dashboard"

interface NotificationFilterRowProps {
  readFilter: ReadFilter
  onReadFilter: (value: ReadFilter) => void
  fSeverity: Severity | ""
  onFSeverity: (value: Severity | "") => void
  fType: FeedItemType | ""
  onFType: (value: FeedItemType | "") => void
}

const readDefs: { v: ReadFilter; l: string }[] = [
  { v: "all", l: "All" },
  { v: "unread", l: "Unread" },
]

function chipClass(on: boolean) {
  return on
    ? "border border-[var(--status-blue-dot)] bg-[var(--status-blue-bg)] text-[var(--status-blue-fg)]"
    : "border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-muted)]"
}

export function NotificationFilterRow({ readFilter, onReadFilter, fSeverity, onFSeverity, fType, onFType }: NotificationFilterRowProps) {
  const { t } = useTranslation("notificationsPage")
  const { t: tCommon } = useTranslation("common")
  return (
    <div className="flex flex-wrap items-center gap-2">
      {readDefs.map((r) => (
        <button
          key={r.v}
          onClick={() => onReadFilter(r.v)}
          className={cn("rounded-full px-3.5 py-[7px] text-xs font-bold whitespace-nowrap", chipClass(readFilter === r.v))}
        >
          {r.v === "all" ? tCommon("all") : t(r.l)}
        </button>
      ))}

      <div className="min-w-[6px] flex-1" />

      <div className="relative inline-flex">
        <select
          value={fSeverity}
          onChange={(e) => onFSeverity(e.target.value as Severity | "")}
          className="appearance-none rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] py-2.5 pr-[30px] pl-3 text-[12.5px] font-semibold text-[var(--text-body)]"
        >
          <option value="">{t("All severity")}</option>
          <option value="red">{t("Critical")}</option>
          <option value="amber">{t("Warning")}</option>
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-[13px] -translate-y-1/2 text-[var(--text-subtle)]" strokeWidth={2.2} />
      </div>

      <div className="relative inline-flex">
        <select
          value={fType}
          onChange={(e) => onFType(e.target.value as FeedItemType | "")}
          className="appearance-none rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] py-2.5 pr-[30px] pl-3 text-[12.5px] font-semibold text-[var(--text-body)]"
        >
          <option value="">{t("All types")}</option>
          {Object.entries(feedItemTypeLabel).map(([type, label]) => (
            <option key={type} value={type}>
              {t(label)}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-[13px] -translate-y-1/2 text-[var(--text-subtle)]" strokeWidth={2.2} />
      </div>
    </div>
  )
}
