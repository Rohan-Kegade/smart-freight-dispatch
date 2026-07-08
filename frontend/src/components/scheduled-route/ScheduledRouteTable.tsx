import { ArrowRight, Eye, Pause, Play, Square } from "lucide-react"
import { StatusBadge } from "@/components/scheduled-route/StatusBadge"
import { RecurrenceSummary } from "@/components/scheduled-route/RecurrenceSummary"
import { formatDate } from "@/lib/vehicle-utils"
import type { Client } from "@/types/client"
import type { Driver } from "@/types/driver"
import type { ScheduledRoute } from "@/types/scheduled-route"
import type { Vehicle } from "@/types/vehicle"

interface ScheduledRouteTableProps {
  routes: ScheduledRoute[]
  clientById: Map<string, Client>
  vehicleById: Map<string, Vehicle>
  driverById: Map<string, Driver>
  nextOccurrenceById: Map<string, string | null>
  onRowClick: (r: ScheduledRoute) => void
  onPause: (r: ScheduledRoute) => void
  onEnd: (r: ScheduledRoute) => void
  onReactivate: (r: ScheduledRoute) => void
}

const th = "px-3.5 py-[11px] text-left text-[11px] font-bold tracking-[.04em] whitespace-nowrap text-[#8b96a5] uppercase"
const td = "px-3.5 py-[11px] align-middle"

export function ScheduledRouteTable({ routes, clientById, vehicleById, driverById, nextOccurrenceById, onRowClick, onPause, onEnd, onReactivate }: ScheduledRouteTableProps) {
  if (routes.length === 0) {
    return (
      <div className="rounded-[14px] border border-[#e8ebef] bg-white p-12 text-center text-[#98a2b3]">
        <div className="text-sm font-bold text-[#667085]">No scheduled routes match your filters</div>
        <div className="mt-1 text-[12.5px]">Try clearing search or filters.</div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-[14px] border border-[#e8ebef] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1240px] border-collapse">
          <thead>
            <tr className="border-b border-[#e8ebef] bg-[#f8fafc]">
              <th className={th}>Route</th>
              <th className={th}>Client</th>
              <th className={th}>Route</th>
              <th className={th}>Recurrence</th>
              <th className={th}>Default Vehicle / Driver</th>
              <th className={th}>Status</th>
              <th className={th}>Next Occurrence</th>
              <th className={`${th} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {routes.map((r) => {
              const client = clientById.get(r.clientId)
              const vehicle = r.defaultAssignment.defaultVehicleId ? vehicleById.get(r.defaultAssignment.defaultVehicleId) : null
              const driver = r.defaultAssignment.defaultDriverId ? driverById.get(r.defaultAssignment.defaultDriverId) : null
              const next = nextOccurrenceById.get(r.id)

              return (
                <tr key={r.id} onClick={() => onRowClick(r)} className="cursor-pointer border-b border-[#f0f2f5] bg-white hover:bg-[#f8fafc]">
                  <td className={td}>
                    <div className="text-[13px] font-semibold text-[#14171c]">{r.routeName}</div>
                    <div className="mt-px font-mono text-[11px] text-[#98a2b3]">{r.id}</div>
                  </td>
                  <td className={td}>
                    <span className="text-[12.5px] font-semibold whitespace-nowrap text-[#2563eb]">{client?.companyName ?? "—"}</span>
                  </td>
                  <td className={td}>
                    <span className="inline-flex items-center gap-[5px] whitespace-nowrap" title={`${r.origin.address} → ${r.destination.address}`}>
                      <span className="max-w-[110px] truncate text-[12.5px] font-semibold text-[#344054]">{r.origin.address.split(",")[0]}</span>
                      <ArrowRight className="size-3 flex-shrink-0 text-[#c3cad4]" strokeWidth={2.4} />
                      <span className="max-w-[110px] truncate text-[12.5px] font-semibold text-[#344054]">{r.destination.address.split(",")[0]}</span>
                    </span>
                  </td>
                  <td className={td}>
                    <RecurrenceSummary recurrence={r.recurrence} />
                  </td>
                  <td className={td}>
                    <div className="font-mono text-xs font-semibold whitespace-nowrap text-[#14171c]">{vehicle?.regNo ?? "Unassigned"}</div>
                    <div className="text-[11px] whitespace-nowrap text-[#98a2b3]">{driver?.name ?? "Unassigned"}</div>
                  </td>
                  <td className={td}>
                    <StatusBadge status={r.status} />
                  </td>
                  <td className={td}>
                    <span className="text-[12.5px] whitespace-nowrap text-[#475467]">{next ? formatDate(next) : "—"}</span>
                  </td>
                  <td className={`${td} text-right`} onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex gap-[3px]">
                      <button
                        onClick={() => onRowClick(r)}
                        title="View / Edit"
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[#98a2b3] hover:bg-[#eef1f4] hover:text-[#344054]"
                      >
                        <Eye className="size-4" strokeWidth={1.8} />
                      </button>
                      {r.status === "active" && (
                        <button
                          onClick={() => onPause(r)}
                          title="Pause route"
                          className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[#98a2b3] hover:bg-[#fbf1e0] hover:text-[#b45309]"
                        >
                          <Pause className="size-4" strokeWidth={1.8} />
                        </button>
                      )}
                      {r.status === "paused" && (
                        <button
                          onClick={() => onReactivate(r)}
                          title="Reactivate route"
                          className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[#98a2b3] hover:bg-[#e7f6ec] hover:text-[#15803d]"
                        >
                          <Play className="size-4" strokeWidth={1.8} />
                        </button>
                      )}
                      <button
                        onClick={() => onEnd(r)}
                        title="End route"
                        disabled={r.status === "ended"}
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[#98a2b3] hover:bg-[#fbe9e9] hover:text-[#c0261c] disabled:pointer-events-none disabled:opacity-30"
                      >
                        <Square className="size-4" strokeWidth={1.8} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
