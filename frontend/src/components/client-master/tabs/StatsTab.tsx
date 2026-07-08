import { formatInr } from "@/lib/client-utils"
import type { ClientStats } from "@/types/client"

interface StatsTabProps {
  stats: ClientStats
}

export function StatsTab({ stats }: StatsTabProps) {
  const cards = [
    { label: "Total Requests", value: String(stats.totalRequestsCount), color: "#14171c" },
    { label: "Completed Trips", value: String(stats.totalCompletedTrips), color: "#15803d" },
    { label: "Total Revenue", value: formatInr(stats.totalRevenue), color: "#1d4ed8" },
    { label: "Avg. Requests / Month", value: String(stats.avgRequestsPerMonth), color: "#6d28d9" },
  ]

  return (
    <div className="flex flex-col gap-3.5">
      <div className="grid grid-cols-1 gap-3 min-[500px]:grid-cols-2">
        {cards.map((c) => (
          <div key={c.label} className="rounded-[13px] border border-[#e8ebef] bg-[#f8fafc] p-4">
            <div className="text-[11px] font-bold tracking-[.04em] text-[#98a2b3] uppercase">{c.label}</div>
            <div className="mt-1.5 font-mono text-2xl font-extrabold tracking-tight" style={{ color: c.color }}>
              {c.value}
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-[11px] border border-[#eef1f4] bg-white px-3.5 py-3 text-[12.5px] text-[#667085]">
        Last request: <span className="font-semibold text-[#344054]">{stats.lastRequestDate ?? "No requests yet"}</span>
      </div>
    </div>
  )
}
