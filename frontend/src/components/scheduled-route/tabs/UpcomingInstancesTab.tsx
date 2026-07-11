import { useTranslation } from "react-i18next"
import { instanceStatusMeta } from "@/lib/scheduled-route-utils"
import type { RouteInstance } from "@/types/scheduled-route"
import type { Vehicle } from "@/types/vehicle"
import type { Driver } from "@/types/driver"

interface UpcomingInstancesTabProps {
  instances: RouteInstance[]
  vehicleById: Map<string, Vehicle>
  driverById: Map<string, Driver>
}

const th = "px-3 py-[9px] text-left text-[10.5px] font-bold tracking-[.04em] text-[var(--text-subtle)] uppercase"
const td = "px-3 py-[10px] align-middle text-[12.5px]"

export function UpcomingInstancesTab({ instances, vehicleById, driverById }: UpcomingInstancesTabProps) {
  const { t } = useTranslation("contracts")
  const { t: tc } = useTranslation("common")
  if (instances.length === 0) {
    return (
      <div className="rounded-[11px] border border-dashed border-[var(--border-subtle)] p-8 text-center">
        <div className="text-sm font-bold text-[var(--text-muted)]">{t("No upcoming occurrences")}</div>
        <div className="mt-1 text-[12.5px] text-[var(--text-subtle)]">{t("This route won't generate any trips in its current window — check the recurrence dates.")}</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="text-[12.5px] text-[var(--text-subtle)]">
        {t("Preview of what the recurrence rule actually produces —")} <span className="font-semibold text-[var(--text-body)]">{t("{{count}} occurrences", { count: instances.length })}</span> {t("in the generation window.")}
      </div>
      <div className="overflow-hidden rounded-[11px] border border-[var(--border-subtle)]">
        <div className="max-h-[420px] overflow-y-auto">
          <table className="w-full min-w-[520px] border-collapse">
            <thead>
              <tr className="sticky top-0 bg-[var(--surface-sidebar)]">
                <th className={th}>{tc("date")}</th>
                <th className={th}>{t("Departure")}</th>
                <th className={th}>{t("Vehicle")}</th>
                <th className={th}>{t("Driver")}</th>
                <th className={th}>{tc("status")}</th>
              </tr>
            </thead>
            <tbody>
              {instances.map((i) => {
                const meta = instanceStatusMeta[i.status]
                const vehicle = i.assignedVehicleId ? vehicleById.get(i.assignedVehicleId) : null
                const driver = i.assignedDriverId ? driverById.get(i.assignedDriverId) : null
                return (
                  <tr key={i.id} className="border-t border-[var(--border-subtle)]">
                    <td className={`${td} font-mono font-semibold whitespace-nowrap text-[var(--text-heading)]`}>{i.date}</td>
                    <td className={`${td} whitespace-nowrap text-[var(--text-body)]`}>{i.departureTime}</td>
                    <td className={`${td} font-mono whitespace-nowrap text-[var(--text-body)]`}>{vehicle?.regNo ?? "—"}</td>
                    <td className={`${td} whitespace-nowrap text-[var(--text-body)]`}>{driver?.name ?? "—"}</td>
                    <td className={td}>
                      <span
                        className="inline-flex items-center gap-[5px] rounded-full px-[9px] py-[3px] text-[11px] font-bold whitespace-nowrap"
                        style={{ background: meta.bg, color: meta.color }}
                      >
                        <span className="size-1.5 flex-shrink-0 rounded-full" style={{ background: meta.dot }} />
                        {t(meta.label)}
                        {i.appliedException && !["skip"].includes(i.appliedException.type) ? t(" · exception") : ""}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
