import { Eye, Pencil, Power } from "lucide-react"
import { useTranslation } from "react-i18next"
import { ClassPill } from "@/components/driver-master/ClassPill"
import { DriverAvatar } from "@/components/driver-master/DriverAvatar"
import { DutyBar } from "@/components/driver-master/DutyBar"
import { RatingChip } from "@/components/driver-master/RatingChip"
import { StatusBadge } from "@/components/driver-master/StatusBadge"
import { dateCellMeta, driverTags, dutyDayLimit, dutyWeekLimit } from "@/lib/driver-utils"
import type { Driver } from "@/types/driver"

interface DriverTableProps {
  drivers: Driver[]
  sel: Record<string, boolean>
  allSelected: boolean
  onToggleSelectAll: () => void
  onToggleSelect: (id: string) => void
  onRowClick: (d: Driver) => void
  onViewClick: (d: Driver) => void
  onToggleActive: (d: Driver) => void
  onAssignClick: (d: Driver) => void
  isColumnVisible: (key: string) => boolean
}

const th = "px-3.5 py-[11px] text-left text-[11px] font-bold tracking-[.04em] whitespace-nowrap text-[var(--text-subtle)] uppercase"
const td = "px-3.5 py-[11px] align-middle"

export function DriverTable({
  drivers,
  sel,
  allSelected,
  onToggleSelectAll,
  onToggleSelect,
  onRowClick,
  onViewClick,
  onToggleActive,
  onAssignClick,
  isColumnVisible,
}: DriverTableProps) {
  const { t } = useTranslation("drivers")
  const { t: tc } = useTranslation("common")
  if (drivers.length === 0) {
    return (
      <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[var(--text-subtle)]">
        <div className="text-sm font-bold text-[var(--text-muted)]">{t("No drivers match your filters")}</div>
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
              <th className={th}>{t("Driver")}</th>
              {isColumnVisible("phone") && <th className={th}>{tc("phone")}</th>}
              {isColumnVisible("status") && <th className={th}>{tc("status")}</th>}
              {isColumnVisible("licenseClass") && <th className={th}>{t("License Class")}</th>}
              {isColumnVisible("licenseExpiry") && <th className={th}>{t("License Expiry")}</th>}
              {isColumnVisible("dutyHours") && <th className={th}>{t("Duty Hours")}</th>}
              {isColumnVisible("currentAssignment") && <th className={th}>{t("Current Assignment")}</th>}
              {isColumnVisible("baseDepot") && <th className={th}>{t("Base Depot")}</th>}
              {isColumnVisible("rating") && <th className={th}>{t("Rating")}</th>}
              <th className={`${th} text-right`}>{tc("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {drivers.map((d) => {
              const lic = dateCellMeta(d.licenseExpiry)
              const tags = driverTags(d)
              const pills = tags.slice(0, 3)
              const more = tags.length - 3
              const selected = !!sel[d.id]
              const hasAssignment = d.status === "onduty" && !!d.assignVehicle

              return (
                <tr
                  key={d.id}
                  onClick={() => onViewClick(d)}
                  className="cursor-pointer border-b border-[var(--border-subtle)] hover:bg-[var(--surface-sidebar)]"
                  style={{ background: selected ? "var(--status-blue-bg)" : "var(--surface-card)" }}
                >
                  <td className={`${td} pr-2 pl-4`} onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => onToggleSelect(d.id)}
                      className="size-[15px] cursor-pointer accent-[#2563eb]"
                    />
                  </td>
                  <td className={td}>
                    <div className="flex items-center gap-2.5">
                      <DriverAvatar id={d.id} initials={d.initials} />
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold whitespace-nowrap text-[var(--text-heading)]">{d.name}</div>
                        <div className="mt-px font-mono text-[11px] text-[var(--text-subtle)]">{d.empId}</div>
                      </div>
                    </div>
                  </td>
                  {isColumnVisible("phone") && (
                    <td className={td}>
                      <span className="font-mono text-[12.5px] whitespace-nowrap text-[var(--text-body)]">{d.phone}</span>
                    </td>
                  )}
                  {isColumnVisible("status") && (
                    <td className={td}>
                      <StatusBadge status={d.status} />
                    </td>
                  )}
                  {isColumnVisible("licenseClass") && (
                    <td className={td}>
                      <div className="flex max-w-[180px] flex-wrap gap-1">
                        {pills.map((p) => (
                          <ClassPill key={p} label={p} />
                        ))}
                        {more > 0 && <span className="self-center text-[11px] font-semibold text-[var(--text-subtle)]">+{more}</span>}
                      </div>
                    </td>
                  )}
                  {isColumnVisible("licenseExpiry") && (
                    <td className={td}>
                      <div className="text-xs font-medium whitespace-nowrap" style={{ color: lic.color, fontWeight: lic.fontWeight }}>
                        {lic.text}
                      </div>
                      <div className="font-mono text-[10.5px] text-[var(--text-subtle)]">{d.licenseNo}</div>
                    </td>
                  )}
                  {isColumnVisible("dutyHours") && (
                    <td className={td}>
                      <div className="flex min-w-[132px] flex-col gap-1.5">
                        <DutyBar label={t("Today")} value={d.dutyToday} max={dutyDayLimit()} />
                        <DutyBar label={t("Week")} value={d.dutyWeek} max={dutyWeekLimit()} />
                      </div>
                    </td>
                  )}
                  {isColumnVisible("currentAssignment") && (
                    <td className={td}>
                      {hasAssignment ? (
                        <a
                          href="#"
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            onAssignClick(d)
                          }}
                          className="text-[12.5px] font-semibold whitespace-nowrap text-[var(--status-blue-dot)]"
                        >
                          {d.assignVehicle}
                          <div className="text-[11px] font-normal text-[var(--text-subtle)]">{d.assignRoute}</div>
                        </a>
                      ) : (
                        <span className="text-[12.5px] text-[var(--status-grey-light-dot)]">—</span>
                      )}
                    </td>
                  )}
                  {isColumnVisible("baseDepot") && (
                    <td className={td}>
                      <span className="text-[12.5px] whitespace-nowrap text-[var(--text-body)]">{d.depot}</span>
                    </td>
                  )}
                  {isColumnVisible("rating") && (
                    <td className={td}>
                      <RatingChip rating={d.rating} />
                    </td>
                  )}
                  <td className={`${td} text-right`} onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex gap-[3px]">
                      <button
                        onClick={() => onViewClick(d)}
                        title={tc("view")}
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--border-subtle)] hover:text-[var(--text-body)]"
                      >
                        <Eye className="size-4" strokeWidth={1.8} />
                      </button>
                      <button
                        onClick={() => onRowClick(d)}
                        title={tc("edit")}
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--border-subtle)] hover:text-[var(--text-body)]"
                      >
                        <Pencil className="size-4" strokeWidth={1.8} />
                      </button>
                      <button
                        onClick={() => onToggleActive(d)}
                        title={d.status === "inactive" ? t("Reactivate") : t("Deactivate")}
                        className={
                          d.status === "inactive"
                            ? "flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--status-green-bg)] hover:text-[var(--status-green-fg)]"
                            : "flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--status-red-bg)] hover:text-[var(--status-red-fg)]"
                        }
                      >
                        <Power className="size-4" strokeWidth={1.8} />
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
