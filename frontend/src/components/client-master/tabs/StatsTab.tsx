import { useTranslation } from "react-i18next"
import { formatInr } from "@/lib/client-utils"
import type { ClientStats } from "@/types/client"

interface StatsTabProps {
  stats: ClientStats
}

export function StatsTab({ stats }: StatsTabProps) {
  const { t } = useTranslation("clients")
  const cards = [
    { label: t("Total Requests"), value: String(stats.totalRequestsCount), color: "var(--text-heading)" },
    { label: t("Completed Trips"), value: String(stats.totalCompletedTrips), color: "var(--status-green-fg)" },
    { label: t("Total Revenue"), value: formatInr(stats.totalRevenue), color: "var(--status-blue-fg)" },
    { label: t("Avg. Requests / Month"), value: String(stats.avgRequestsPerMonth), color: "var(--status-violet-fg)" },
  ]

  return (
    <div className="flex flex-col gap-3.5">
      <div className="grid grid-cols-1 gap-3 min-[500px]:grid-cols-2">
        {cards.map((c) => (
          <div key={c.label} className="rounded-[13px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] p-4">
            <div className="text-[11px] font-bold tracking-[.04em] text-[var(--text-subtle)] uppercase">{c.label}</div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold tracking-tight" style={{ color: c.color }}>
              {c.value}
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-[11px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-3 text-[12.5px] text-[var(--text-muted)]">
        {t("Last request:")} <span className="font-semibold text-[var(--text-body)]">{stats.lastRequestDate ?? t("No requests yet")}</span>
      </div>
    </div>
  )
}
