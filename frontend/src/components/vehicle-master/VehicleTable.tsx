import { Eye, Pencil, Power } from "lucide-react"
import { useTranslation } from "react-i18next"
import { CargoPill } from "@/components/vehicle-master/CargoPill"
import { StatusBadge } from "@/components/vehicle-master/StatusBadge"
import { VehicleTypeIcon } from "@/components/vehicle-master/VehicleTypeIcon"
import { dateCellMeta, formatDate, typeLabels } from "@/lib/vehicle-utils"
import type { Vehicle } from "@/types/vehicle"

interface VehicleTableProps {
  vehicles: Vehicle[]
  sel: Record<string, boolean>
  allSelected: boolean
  onToggleSelectAll: () => void
  onToggleSelect: (id: string) => void
  onRowClick: (v: Vehicle) => void
  onViewClick: (v: Vehicle) => void
  onToggleActive: (v: Vehicle) => void
  onDriverClick: (driverName: string) => void
  isColumnVisible: (key: string) => boolean
}

const th = "px-3.5 py-[11px] text-left text-[11px] font-bold tracking-[.04em] whitespace-nowrap text-[var(--text-subtle)] uppercase"
const td = "px-3.5 py-[11px] align-middle"

export function VehicleTable({
  vehicles,
  sel,
  allSelected,
  onToggleSelectAll,
  onToggleSelect,
  onRowClick,
  onViewClick,
  onToggleActive,
  onDriverClick,
  isColumnVisible,
}: VehicleTableProps) {
  const { t } = useTranslation("fleet")
  const { t: tc } = useTranslation("common")
  if (vehicles.length === 0) {
    return (
      <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[var(--text-subtle)]">
        <div className="text-sm font-bold text-[var(--text-muted)]">{t("No vehicles match your filters")}</div>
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
              <th className={th}>{t("Vehicle No.")}</th>
              {isColumnVisible("type") && <th className={th}>{t("Type")}</th>}
              {isColumnVisible("status") && <th className={th}>{tc("status")}</th>}
              {isColumnVisible("capacity") && <th className={th}>{t("Capacity")}</th>}
              {isColumnVisible("compatibility") && <th className={th}>{t("Compatibility")}</th>}
              {isColumnVisible("location") && <th className={th}>{t("Location")}</th>}
              {isColumnVisible("insurance") && <th className={th}>{t("Insurance")}</th>}
              {isColumnVisible("fitnessPermit") && <th className={th}>{t("Fitness / Permit")}</th>}
              {isColumnVisible("nextMaint") && <th className={th}>{t("Next Maint.")}</th>}
              {isColumnVisible("driver") && <th className={th}>{t("Driver")}</th>}
              <th className={`${th} text-right`}>{tc("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v) => {
              const ins = dateCellMeta(v.insExpiry)
              const fit = dateCellMeta(v.fitnessExpiry)
              const prm = dateCellMeta(v.permitExpiry)
              const pills = v.cargo.slice(0, 2)
              const more = v.cargo.length - 2
              const selected = !!sel[v.id]

              return (
                <tr
                  key={v.id}
                  onClick={() => onViewClick(v)}
                  className="cursor-pointer border-b border-[var(--border-subtle)] hover:bg-[var(--surface-sidebar)]"
                  style={{ background: selected ? "var(--status-blue-bg)" : "var(--surface-card)" }}
                >
                  <td className={`${td} pr-2 pl-4`} onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => onToggleSelect(v.id)}
                      className="size-[15px] cursor-pointer accent-[#2563eb]"
                    />
                  </td>
                  <td className={td}>
                    <div className="font-mono text-[13px] font-semibold text-[var(--text-heading)]">{v.regNo}</div>
                    <div className="mt-px text-[11px] text-[var(--text-subtle)]">
                      {v.make} {v.model}
                    </div>
                  </td>
                  {isColumnVisible("type") && (
                    <td className={td}>
                      <div className="flex items-center gap-2">
                        <span className="flex size-7 flex-shrink-0 items-center justify-center rounded-lg bg-[var(--surface-page)] text-[var(--text-body)]">
                          <VehicleTypeIcon type={v.type} />
                        </span>
                        <span className="text-[12.5px] whitespace-nowrap text-[var(--text-body)]">{t(typeLabels[v.type])}</span>
                      </div>
                    </td>
                  )}
                  {isColumnVisible("status") && (
                    <td className={td}>
                      <StatusBadge status={v.status} />
                    </td>
                  )}
                  {isColumnVisible("capacity") && (
                    <td className={td}>
                      <div className="text-[12.5px] whitespace-nowrap text-[var(--text-body)]">{v.maxWeight} t</div>
                      <div className="text-[11px] text-[var(--text-subtle)]">{v.maxVolume} cbm</div>
                    </td>
                  )}
                  {isColumnVisible("compatibility") && (
                    <td className={td}>
                      <div className="flex max-w-[170px] flex-wrap gap-1">
                        {pills.map((p) => (
                          <CargoPill key={p} label={p} />
                        ))}
                        {more > 0 && <span className="self-center text-[11px] font-semibold text-[var(--text-subtle)]">+{more}</span>}
                      </div>
                    </td>
                  )}
                  {isColumnVisible("location") && (
                    <td className={td}>
                      <span className="text-[12.5px] whitespace-nowrap text-[var(--text-body)]">{v.location}</span>
                    </td>
                  )}
                  {isColumnVisible("insurance") && (
                    <td className={td}>
                      <div
                        className="text-xs font-medium whitespace-nowrap"
                        style={{ color: ins.color, fontWeight: ins.fontWeight }}
                      >
                        {ins.text}
                      </div>
                      <div className="text-[10.5px] text-[var(--text-subtle)]">{v.insPolicy}</div>
                    </td>
                  )}
                  {isColumnVisible("fitnessPermit") && (
                    <td className={td}>
                      <div className="mb-0.5 text-xs font-medium whitespace-nowrap" style={{ color: fit.color, fontWeight: fit.fontWeight }}>
                        {t("Fit · {{text}}", { text: fit.text })}
                      </div>
                      <div className="text-xs font-medium whitespace-nowrap" style={{ color: prm.color, fontWeight: prm.fontWeight }}>
                        {t("Prm · {{text}}", { text: prm.text })}
                      </div>
                    </td>
                  )}
                  {isColumnVisible("nextMaint") && (
                    <td className={td}>
                      <div className="text-xs whitespace-nowrap text-[var(--text-body)]">{formatDate(v.nextServiceDate)}</div>
                      <div className="text-[10.5px] text-[var(--text-subtle)]">{v.nextKm ? `${v.nextKm.toLocaleString()} km` : ""}</div>
                    </td>
                  )}
                  {isColumnVisible("driver") && (
                    <td className={td}>
                      {v.driver ? (
                        <a
                          href="#"
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            onDriverClick(v.driver!)
                          }}
                          className="text-[12.5px] font-semibold whitespace-nowrap text-[var(--status-blue-dot)]"
                        >
                          {v.driver}
                        </a>
                      ) : (
                        <span className="text-[12.5px] text-[var(--status-grey-light-dot)]">—</span>
                      )}
                    </td>
                  )}
                  <td className={`${td} text-right`} onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex gap-[3px]">
                      <button
                        onClick={() => onViewClick(v)}
                        title={tc("view")}
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--border-subtle)] hover:text-[var(--text-body)]"
                      >
                        <Eye className="size-4" strokeWidth={1.8} />
                      </button>
                      <button
                        onClick={() => onRowClick(v)}
                        title={tc("edit")}
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--border-subtle)] hover:text-[var(--text-body)]"
                      >
                        <Pencil className="size-4" strokeWidth={1.8} />
                      </button>
                      <button
                        onClick={() => onToggleActive(v)}
                        title={v.status === "inactive" ? t("Reactivate") : t("Deactivate")}
                        className={
                          v.status === "inactive"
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
