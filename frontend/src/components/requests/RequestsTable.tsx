import { ArrowRight, Repeat, Trash2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { ageSeverity, ageText, cargoCategoryColor, requestPriorityMeta, requestStatusMeta, statusDotFor, statusLabelFor } from "@/lib/request-utils"
import type { TransportRequest } from "@/types/request"

interface RequestsTableProps {
  rows: TransportRequest[]
  sel: Record<string, boolean>
  allSelected: boolean
  someSelected: boolean
  onToggleSelectAll: () => void
  onToggleSelect: (id: string) => void
  onRowClick: (r: TransportRequest) => void
  onVehicleClick: (r: TransportRequest) => void
  onDelete: (id: string) => void
  isColumnVisible: (key: string) => boolean
}

const th = "px-3.5 py-[11px] text-left text-[10.5px] font-bold tracking-[.05em] whitespace-nowrap text-[var(--text-subtle)] uppercase"
const td = "px-3.5 py-3 align-middle"

export function RequestsTable({
  rows,
  sel,
  allSelected,
  someSelected,
  onToggleSelectAll,
  onToggleSelect,
  onRowClick,
  onVehicleClick,
  onDelete,
  isColumnVisible,
}: RequestsTableProps) {
  const { t } = useTranslation("requests")
  const { t: tc } = useTranslation("common")
  return (
    <div className="overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1080px] border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-page)]">
              <th className="w-11 py-[11px] pr-2 pl-4">
                <span
                  onClick={onToggleSelectAll}
                  className={cn(
                    "inline-flex size-[18px] cursor-pointer items-center justify-center rounded-[5px] border",
                    allSelected || someSelected ? "border-transparent bg-[var(--status-blue-dot)]" : "border-[var(--border-default)] bg-[var(--surface-card)]"
                  )}
                >
                  {allSelected && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="4 12 10 18 20 6" />
                    </svg>
                  )}
                  {someSelected && !allSelected && <span className="h-0.5 w-[9px] rounded-sm bg-[var(--surface-card)]" />}
                </span>
              </th>
              <th className={cn(th, "w-[100px]")}>{t("Request")}</th>
              {isColumnVisible("client") && <th className={th}>{t("Client")}</th>}
              {isColumnVisible("cargo") && <th className={th}>{t("Cargo")}</th>}
              {isColumnVisible("route") && <th className={th}>{t("Route")}</th>}
              {isColumnVisible("pickup") && <th className={th}>{t("Pickup")}</th>}
              {isColumnVisible("priority") && <th className={th}>{t("Priority")}</th>}
              {isColumnVisible("status") && <th className={th}>{tc("status")}</th>}
              {isColumnVisible("vehicleDriver") && <th className={th}>{t("Vehicle / Driver")}</th>}
              {isColumnVisible("rate") && <th className={`${th} text-right`}>{t("Rate")}</th>}
              {isColumnVisible("age") && <th className={th}>{t("Age")}</th>}
              <th className={cn(th, "w-[130px] text-right")}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const selected = !!sel[r.id]
              const isCritical = r.priority === "critical"
              const cancelled = r.status === "cancelled"
              const cc = cargoCategoryColor(r.category)
              const pm = requestPriorityMeta[r.priority]
              const deletable = r.status === "draft" || r.status === "pending"
              const age = ageText(r.ageMin)
              const severity = ageSeverity(r.ageMin)

              return (
                <tr
                  key={r.id}
                  onClick={() => onRowClick(r)}
                  className="cursor-pointer border-b border-[var(--border-subtle)] hover:bg-[var(--surface-page)]"
                  style={{
                    background: selected ? "var(--status-blue-bg)" : "var(--surface-card)",
                    boxShadow: isCritical ? "inset 3px 0 0 var(--status-red-dot)" : "none",
                  }}
                >
                  <td className={`${td} pr-2 pl-4`} onClick={(e) => e.stopPropagation()}>
                    <span
                      onClick={() => onToggleSelect(r.id)}
                      className={cn(
                        "inline-flex size-[18px] cursor-pointer items-center justify-center rounded-[5px] border",
                        selected ? "border-transparent bg-[var(--status-blue-dot)]" : "border-[var(--border-default)] bg-[var(--surface-card)]"
                      )}
                    >
                      {selected && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="4 12 10 18 20 6" />
                        </svg>
                      )}
                    </span>
                  </td>
                  <td className={cn(td, "w-[100px]")}>
                    <div className="flex items-center gap-1.5" title={r.id}>
                      <span className="truncate font-mono text-[12.5px] font-semibold text-[var(--text-heading)]">{r.id}</span>
                      {r.recurring && (
                        <span title={t("Recurring route")} className="inline-flex flex-shrink-0 text-[var(--status-violet-fg)]">
                          <Repeat className="size-[11px]" strokeWidth={2.6} />
                        </span>
                      )}
                    </div>
                  </td>
                  {isColumnVisible("client") && (
                    <td className={td}>
                      <span className="text-[13px] font-semibold whitespace-nowrap text-[var(--text-heading)]">{r.client}</span>
                    </td>
                  )}
                  {isColumnVisible("cargo") && (
                    <td className={td}>
                      <span
                        className="inline-block rounded-full px-2 py-[3px] text-[11px] font-bold whitespace-nowrap"
                        style={{ background: cc.bg, color: cc.color }}
                      >
                        {t(r.category)}
                      </span>
                    </td>
                  )}
                  {isColumnVisible("route") && (
                    <td className={td}>
                      <span className="inline-flex items-center gap-[5px] whitespace-nowrap" title={`${r.origin} → ${r.dest}`}>
                        <span className="text-[12.5px] font-semibold text-[var(--text-body)]">{r.origin}</span>
                        <ArrowRight className="size-[13px] text-[var(--status-grey-light-dot)]" strokeWidth={2.4} />
                        <span className="text-[12.5px] font-semibold text-[var(--text-body)]">{r.dest}</span>
                      </span>
                    </td>
                  )}
                  {isColumnVisible("pickup") && (
                    <td className={td}>
                      <span className="text-[12.5px] whitespace-nowrap text-[var(--text-body)]">{r.pickup}</span>
                    </td>
                  )}
                  {isColumnVisible("priority") && (
                    <td className={td}>
                      <span
                        className="inline-flex items-center gap-[5px] rounded-full px-[9px] py-[3px] text-[11.5px] font-bold whitespace-nowrap"
                        style={{ background: pm.bg, color: pm.color }}
                      >
                        <span className="size-1.5 flex-shrink-0 rounded-full" style={{ background: pm.dot }} />
                        {t(pm.label)}
                      </span>
                    </td>
                  )}
                  {isColumnVisible("status") && (
                    <td className={td}>
                      <span
                        className={cn(
                          "inline-flex items-center gap-[5px] rounded-full px-[9px] py-[3px] text-[11.5px] font-bold whitespace-nowrap",
                          cancelled && "line-through"
                        )}
                        style={{ background: requestStatusMeta[r.status].bg, color: requestStatusMeta[r.status].color }}
                      >
                        <span className="size-1.5 flex-shrink-0 rounded-full" style={{ background: statusDotFor(r) }} />
                        {t(statusLabelFor(r))}
                      </span>
                    </td>
                  )}
                  {isColumnVisible("vehicleDriver") && (
                    <td className={td}>
                      {r.vehicle ? (
                        <a
                          href="#"
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            onVehicleClick(r)
                          }}
                          className="flex flex-col leading-tight text-[var(--status-blue-dot)]"
                        >
                          <span className="font-mono text-xs font-semibold">{r.vehicle}</span>
                          <span className="text-[11px] text-[var(--text-subtle)]">{r.driver}</span>
                        </a>
                      ) : (
                        <span className="text-sm text-[var(--status-grey-light-dot)]">—</span>
                      )}
                    </td>
                  )}
                  {isColumnVisible("rate") && (
                    <td className={`${td} text-right`}>
                      <span className="font-mono text-[12.5px] font-semibold text-[var(--text-body)]">{r.rate}</span>
                    </td>
                  )}
                  {isColumnVisible("age") && (
                    <td className={td}>
                      {age && (
                        <span
                          className={cn(
                            "text-xs font-semibold whitespace-nowrap",
                            severity === "critical" && "rounded-full bg-[var(--status-red-bg)] px-[9px] py-[3px] font-bold text-[var(--status-red-fg)]",
                            severity === "warn" && "rounded-full bg-[var(--status-amber-bg)] px-[9px] py-[3px] font-bold text-[var(--status-amber-fg)]",
                            severity === "none" && "text-[var(--text-muted)]"
                          )}
                        >
                          {age}
                        </span>
                      )}
                    </td>
                  )}
                  <td className={`${td} relative text-right`} onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onDelete(r.id)}
                        disabled={!deletable}
                        title={deletable ? tc("delete") : t("Can't delete — only draft or pending requests can be deleted")}
                        className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--status-red-fg)] hover:bg-[var(--status-red-bg)] disabled:pointer-events-none disabled:opacity-30"
                      >
                        <Trash2 className="size-[15px]" strokeWidth={1.9} />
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
