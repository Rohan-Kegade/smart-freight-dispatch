import { ArrowRight, Eye, Pause, Pencil, Play, Square } from "lucide-react"
import { useTranslation } from "react-i18next"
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
  sel: Record<string, boolean>
  allSelected: boolean
  onToggleSelectAll: () => void
  onToggleSelect: (id: string) => void
  onRowClick: (r: ScheduledRoute) => void
  onViewClick: (r: ScheduledRoute) => void
  onPause: (r: ScheduledRoute) => void
  onEnd: (r: ScheduledRoute) => void
  onReactivate: (r: ScheduledRoute) => void
  isColumnVisible: (key: string) => boolean
}

const th = "px-3.5 py-[11px] text-left text-[11px] font-bold tracking-[.04em] whitespace-nowrap text-[var(--text-subtle)] uppercase"
const td = "px-3.5 py-[11px] align-middle"

export function ScheduledRouteTable({
  routes,
  clientById,
  vehicleById,
  driverById,
  nextOccurrenceById,
  sel,
  allSelected,
  onToggleSelectAll,
  onToggleSelect,
  onRowClick,
  onViewClick,
  onPause,
  onEnd,
  onReactivate,
  isColumnVisible,
}: ScheduledRouteTableProps) {
  const { t } = useTranslation("contracts")
  const { t: tc } = useTranslation("common")
  if (routes.length === 0) {
    return (
      <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[var(--text-subtle)]">
        <div className="text-sm font-bold text-[var(--text-muted)]">{t("No scheduled routes match your filters")}</div>
        <div className="mt-1 text-[12.5px]">{t("Try clearing search or filters.")}</div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1240px] border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-sidebar)]">
              <th className="w-5 py-[11px] pr-2 pl-4">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                  className="size-[15px] cursor-pointer accent-[#2563eb]"
                />
              </th>
              <th className={th}>{t("Route")}</th>
              {isColumnVisible("client") && <th className={th}>{t("Client")}</th>}
              {isColumnVisible("route") && <th className={th}>{t("Route")}</th>}
              {isColumnVisible("recurrence") && <th className={th}>{t("Recurrence")}</th>}
              {isColumnVisible("defaultAssignment") && <th className={th}>{t("Default Vehicle / Driver")}</th>}
              {isColumnVisible("status") && <th className={th}>{tc("status")}</th>}
              {isColumnVisible("nextOccurrence") && <th className={th}>{t("Next Occurrence")}</th>}
              <th className={`${th} text-right`}>{tc("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {routes.map((r) => {
              const client = clientById.get(r.clientId)
              const vehicle = r.defaultAssignment.defaultVehicleId ? vehicleById.get(r.defaultAssignment.defaultVehicleId) : null
              const driver = r.defaultAssignment.defaultDriverId ? driverById.get(r.defaultAssignment.defaultDriverId) : null
              const next = nextOccurrenceById.get(r.id)
              const selected = !!sel[r.id]

              return (
                <tr
                  key={r.id}
                  onClick={() => onViewClick(r)}
                  className="cursor-pointer border-b border-[var(--border-subtle)] hover:bg-[var(--surface-sidebar)]"
                  style={{ background: selected ? "var(--status-blue-bg)" : "var(--surface-card)" }}
                >
                  <td className={`${td} pr-2 pl-4`} onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => onToggleSelect(r.id)}
                      className="size-[15px] cursor-pointer accent-[#2563eb]"
                    />
                  </td>
                  <td className={td}>
                    <div className="text-[13px] font-semibold text-[var(--text-heading)]">{r.routeName}</div>
                    <div className="mt-px font-mono text-[11px] text-[var(--text-subtle)]">{r.id}</div>
                  </td>
                  {isColumnVisible("client") && (
                    <td className={td}>
                      <span className="text-[12.5px] font-semibold whitespace-nowrap text-[var(--status-blue-dot)]">{client?.companyName ?? "—"}</span>
                    </td>
                  )}
                  {isColumnVisible("route") && (
                    <td className={td}>
                      <span className="inline-flex items-center gap-[5px] whitespace-nowrap" title={`${r.origin.address} → ${r.destination.address}`}>
                        <span className="max-w-[110px] truncate text-[12.5px] font-semibold text-[var(--text-body)]">{r.origin.address.split(",")[0]}</span>
                        <ArrowRight className="size-3 flex-shrink-0 text-[var(--status-grey-light-dot)]" strokeWidth={2.4} />
                        <span className="max-w-[110px] truncate text-[12.5px] font-semibold text-[var(--text-body)]">{r.destination.address.split(",")[0]}</span>
                      </span>
                    </td>
                  )}
                  {isColumnVisible("recurrence") && (
                    <td className={td}>
                      <RecurrenceSummary recurrence={r.recurrence} />
                    </td>
                  )}
                  {isColumnVisible("defaultAssignment") && (
                    <td className={td}>
                      <div className="font-mono text-xs font-semibold whitespace-nowrap text-[var(--text-heading)]">{vehicle?.regNo ?? t("Unassigned")}</div>
                      <div className="text-[11px] whitespace-nowrap text-[var(--text-subtle)]">{driver?.name ?? t("Unassigned")}</div>
                    </td>
                  )}
                  {isColumnVisible("status") && (
                    <td className={td}>
                      <StatusBadge status={r.status} />
                    </td>
                  )}
                  {isColumnVisible("nextOccurrence") && (
                    <td className={td}>
                      <span className="text-[12.5px] whitespace-nowrap text-[var(--text-body)]">{next ? formatDate(next) : "—"}</span>
                    </td>
                  )}
                  <td className={`${td} text-right`} onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex gap-[3px]">
                      <button
                        onClick={() => onViewClick(r)}
                        title={tc("view")}
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--border-subtle)] hover:text-[var(--text-body)]"
                      >
                        <Eye className="size-4" strokeWidth={1.8} />
                      </button>
                      <button
                        onClick={() => onRowClick(r)}
                        title={tc("edit")}
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--border-subtle)] hover:text-[var(--text-body)]"
                      >
                        <Pencil className="size-4" strokeWidth={1.8} />
                      </button>
                      {r.status === "active" && (
                        <button
                          onClick={() => onPause(r)}
                          title={t("Pause route")}
                          className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--status-amber-bg)] hover:text-[var(--status-amber-fg)]"
                        >
                          <Pause className="size-4" strokeWidth={1.8} />
                        </button>
                      )}
                      {r.status === "paused" && (
                        <button
                          onClick={() => onReactivate(r)}
                          title={t("Reactivate route")}
                          className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--status-green-bg)] hover:text-[var(--status-green-fg)]"
                        >
                          <Play className="size-4" strokeWidth={1.8} />
                        </button>
                      )}
                      <button
                        onClick={() => onEnd(r)}
                        title={t("End route")}
                        disabled={r.status === "ended"}
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--status-red-bg)] hover:text-[var(--status-red-fg)] disabled:pointer-events-none disabled:opacity-30"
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
