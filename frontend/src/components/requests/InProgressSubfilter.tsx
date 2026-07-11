import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import type { InProgFilter } from "@/types/request"

interface InProgressSubfilterProps {
  inProg: InProgFilter
  onChange: (value: InProgFilter) => void
}

const DEFS: [InProgFilter, string][] = [
  ["all", "All"],
  ["ontime", "On-time"],
  ["delayed", "Delayed"],
]

export function InProgressSubfilter({ inProg, onChange }: InProgressSubfilterProps) {
  const { t } = useTranslation("requests")
  return (
    <div className="flex flex-wrap items-center gap-2 px-4 pt-2.5 sm:px-6">
      <span className="text-[11px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("In-progress")}</span>
      {DEFS.map(([k, label]) => {
        const on = inProg === k
        const isDelayed = k === "delayed"
        const isOntime = k === "ontime"
        return (
          <button
            key={k}
            onClick={() => onChange(k)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-bold",
              on
                ? isDelayed
                  ? "border-[var(--status-red-dot)] bg-[var(--status-red-bg)] text-[var(--status-red-fg)]"
                  : isOntime
                    ? "border-[var(--status-green-dot)] bg-[var(--status-green-bg)] text-[var(--status-green-fg)]"
                    : "border-[var(--status-blue-dot)] bg-[var(--status-blue-bg)] text-[var(--status-blue-fg)]"
                : "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-muted)]"
            )}
          >
            {k !== "all" && (
              <span className={cn("size-[7px] flex-shrink-0 rounded-full", isDelayed ? "bg-[var(--status-red-dot)]" : "bg-[var(--status-green-dot)]")} />
            )}
            {t(label)}
          </button>
        )
      })}
    </div>
  )
}
