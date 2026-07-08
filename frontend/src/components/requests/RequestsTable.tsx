import { ArrowRight, Eye, MoreVertical, Repeat } from "lucide-react"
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
  openMenuId: string | null
  onToggleMenu: (id: string) => void
  onCloseMenu: () => void
  onRowClick: (r: TransportRequest) => void
  onVehicleClick: (r: TransportRequest) => void
  onFindMatch: (id: string) => void
  onView: (id: string) => void
  onEdit: (id: string) => void
  onDuplicate: (id: string) => void
  onCancel: (id: string) => void
}

const th = "px-3.5 py-[11px] text-left text-[10.5px] font-bold tracking-[.05em] whitespace-nowrap text-[#8b96a5] uppercase"
const td = "px-3.5 py-3 align-middle"

export function RequestsTable({
  rows,
  sel,
  allSelected,
  someSelected,
  onToggleSelectAll,
  onToggleSelect,
  openMenuId,
  onToggleMenu,
  onCloseMenu,
  onRowClick,
  onVehicleClick,
  onFindMatch,
  onView,
  onEdit,
  onDuplicate,
  onCancel,
}: RequestsTableProps) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-[#e8ebef] bg-white">
      {openMenuId && <div className="fixed inset-0 z-[90]" onClick={onCloseMenu} />}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1080px] border-collapse">
          <thead>
            <tr className="border-b border-[#e6e9ee] bg-[#fafbfc]">
              <th className="w-11 py-[11px] pr-2 pl-4">
                <span
                  onClick={onToggleSelectAll}
                  className={cn(
                    "inline-flex size-[18px] cursor-pointer items-center justify-center rounded-[5px] border",
                    allSelected || someSelected ? "border-transparent bg-[#2563eb]" : "border-[#cdd3db] bg-white"
                  )}
                >
                  {allSelected && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="4 12 10 18 20 6" />
                    </svg>
                  )}
                  {someSelected && !allSelected && <span className="h-0.5 w-[9px] rounded-sm bg-white" />}
                </span>
              </th>
              <th className={th}>Request</th>
              <th className={th}>Client</th>
              <th className={th}>Cargo</th>
              <th className={th}>Route</th>
              <th className={th}>Pickup</th>
              <th className={th}>Priority</th>
              <th className={th}>Status</th>
              <th className={th}>Vehicle / Driver</th>
              <th className={`${th} text-right`}>Rate</th>
              <th className={th}>Age</th>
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
              const menuOpen = openMenuId === r.id
              const age = ageText(r.ageMin)
              const severity = ageSeverity(r.ageMin)

              return (
                <tr
                  key={r.id}
                  onClick={() => onRowClick(r)}
                  className="cursor-pointer border-b border-[#f0f2f5] hover:bg-[#fafbfc]"
                  style={{
                    background: selected ? "#f5f9ff" : "#fff",
                    boxShadow: isCritical ? "inset 3px 0 0 #dc2626" : "none",
                  }}
                >
                  <td className={`${td} pr-2 pl-4`} onClick={(e) => e.stopPropagation()}>
                    <span
                      onClick={() => onToggleSelect(r.id)}
                      className={cn(
                        "inline-flex size-[18px] cursor-pointer items-center justify-center rounded-[5px] border",
                        selected ? "border-transparent bg-[#2563eb]" : "border-[#cdd3db] bg-white"
                      )}
                    >
                      {selected && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="4 12 10 18 20 6" />
                        </svg>
                      )}
                    </span>
                  </td>
                  <td className={td}>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[12.5px] font-semibold text-[#14171c]">{r.id}</span>
                      {r.recurring && (
                        <span title="Recurring route" className="inline-flex flex-shrink-0 text-[#6d28d9]">
                          <Repeat className="size-[11px]" strokeWidth={2.6} />
                        </span>
                      )}
                    </div>
                  </td>
                  <td className={td}>
                    <span className="text-[13px] font-semibold whitespace-nowrap text-[#14171c]">{r.client}</span>
                  </td>
                  <td className={td}>
                    <span
                      className="inline-block rounded-full px-2 py-[3px] text-[11px] font-bold whitespace-nowrap"
                      style={{ background: cc.bg, color: cc.color }}
                    >
                      {r.category}
                    </span>
                  </td>
                  <td className={td}>
                    <span className="inline-flex items-center gap-[5px] whitespace-nowrap" title={`${r.origin} → ${r.dest}`}>
                      <span className="text-[12.5px] font-semibold text-[#344054]">{r.origin}</span>
                      <ArrowRight className="size-[13px] text-[#c3cad4]" strokeWidth={2.4} />
                      <span className="text-[12.5px] font-semibold text-[#344054]">{r.dest}</span>
                    </span>
                  </td>
                  <td className={td}>
                    <span className="text-[12.5px] whitespace-nowrap text-[#475467]">{r.pickup}</span>
                  </td>
                  <td className={td}>
                    <span
                      className="inline-flex items-center gap-[5px] rounded-full px-[9px] py-[3px] text-[11.5px] font-bold whitespace-nowrap"
                      style={{ background: pm.bg, color: pm.color }}
                    >
                      <span className="size-1.5 flex-shrink-0 rounded-full" style={{ background: pm.dot }} />
                      {pm.label}
                    </span>
                  </td>
                  <td className={td}>
                    <span
                      className={cn(
                        "inline-flex items-center gap-[5px] rounded-full px-[9px] py-[3px] text-[11.5px] font-bold whitespace-nowrap",
                        cancelled && "line-through"
                      )}
                      style={{ background: requestStatusMeta[r.status].bg, color: requestStatusMeta[r.status].color }}
                    >
                      <span className="size-1.5 flex-shrink-0 rounded-full" style={{ background: statusDotFor(r) }} />
                      {statusLabelFor(r)}
                    </span>
                  </td>
                  <td className={td}>
                    {r.vehicle ? (
                      <a
                        href="#"
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          onVehicleClick(r)
                        }}
                        className="flex flex-col leading-tight text-[#2563eb]"
                      >
                        <span className="font-mono text-xs font-semibold">{r.vehicle}</span>
                        <span className="text-[11px] text-[#98a2b3]">{r.driver}</span>
                      </a>
                    ) : (
                      <span className="text-sm text-[#c3cad4]">—</span>
                    )}
                  </td>
                  <td className={`${td} text-right`}>
                    <span className="font-mono text-[12.5px] font-semibold text-[#344054]">{r.rate}</span>
                  </td>
                  <td className={td}>
                    {age && (
                      <span
                        className={cn(
                          "text-xs font-semibold whitespace-nowrap",
                          severity === "critical" && "rounded-full bg-[#fbe9e9] px-[9px] py-[3px] font-bold text-[#c0261c]",
                          severity === "warn" && "rounded-full bg-[#fbf1e0] px-[9px] py-[3px] font-bold text-[#b45309]",
                          severity === "none" && "text-[#667085]"
                        )}
                      >
                        {age}
                      </span>
                    )}
                  </td>
                  <td className={`${td} relative text-right`} onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1.5">
                      {r.status === "pending" && (
                        <button
                          onClick={() => onFindMatch(r.id)}
                          className="rounded-lg border border-[#2563eb] bg-[#eef4ff] px-[11px] py-1.5 text-xs font-bold whitespace-nowrap text-[#1d4ed8]"
                        >
                          Find match
                        </button>
                      )}
                      <button
                        onClick={() => onView(r.id)}
                        title="View"
                        className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border border-[#e3e7ec] bg-white text-[#667085] hover:bg-[#f4f6f8]"
                      >
                        <Eye className="size-[15px]" strokeWidth={1.9} />
                      </button>
                      <button
                        onClick={() => onToggleMenu(r.id)}
                        title="More"
                        className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border border-[#e3e7ec] bg-white text-[#667085] hover:bg-[#f4f6f8]"
                      >
                        <MoreVertical className="size-[15px]" strokeWidth={2.4} />
                      </button>
                      {menuOpen && (
                        <div className="absolute top-full right-2 z-[100] mt-1 min-w-[150px] rounded-[11px] border border-[#e6e9ee] bg-white p-[5px] shadow-[0_12px_32px_rgba(16,24,40,.16)]">
                          <button
                            onClick={() => onEdit(r.id)}
                            className="block w-full rounded-[7px] px-[13px] py-[9px] text-left text-[13px] font-semibold whitespace-nowrap text-[#344054] hover:bg-[#f5f7fa]"
                          >
                            Edit request
                          </button>
                          <button
                            onClick={() => onDuplicate(r.id)}
                            className="block w-full rounded-[7px] px-[13px] py-[9px] text-left text-[13px] font-semibold whitespace-nowrap text-[#344054] hover:bg-[#f5f7fa]"
                          >
                            Duplicate
                          </button>
                          <button
                            onClick={() => onCancel(r.id)}
                            className="block w-full rounded-[7px] px-[13px] py-[9px] text-left text-[13px] font-semibold whitespace-nowrap text-[#c0261c] hover:bg-[#f5f7fa]"
                          >
                            Cancel request
                          </button>
                        </div>
                      )}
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
