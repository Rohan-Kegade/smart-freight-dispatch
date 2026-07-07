import { Eye, Pencil, Power } from "lucide-react"
import { ClassPill } from "@/components/driver-master/ClassPill"
import { DriverAvatar } from "@/components/driver-master/DriverAvatar"
import { DutyBar } from "@/components/driver-master/DutyBar"
import { RatingChip } from "@/components/driver-master/RatingChip"
import { StatusBadge } from "@/components/driver-master/StatusBadge"
import { DUTY_DAY_LIMIT, DUTY_WEEK_LIMIT, dateCellMeta, driverTags } from "@/lib/driver-utils"
import type { Driver } from "@/types/driver"

interface DriverTableProps {
  drivers: Driver[]
  sel: Record<string, boolean>
  allSelected: boolean
  onToggleSelectAll: () => void
  onToggleSelect: (id: string) => void
  onRowClick: (d: Driver) => void
  onDeactivate: (d: Driver) => void
  onAssignClick: (d: Driver) => void
}

const th = "px-3.5 py-[11px] text-left text-[11px] font-bold tracking-[.04em] whitespace-nowrap text-[#8b96a5] uppercase"
const td = "px-3.5 py-[11px] align-middle"

export function DriverTable({
  drivers,
  sel,
  allSelected,
  onToggleSelectAll,
  onToggleSelect,
  onRowClick,
  onDeactivate,
  onAssignClick,
}: DriverTableProps) {
  if (drivers.length === 0) {
    return (
      <div className="rounded-[14px] border border-[#e8ebef] bg-white p-12 text-center text-[#98a2b3]">
        <div className="text-sm font-bold text-[#667085]">No drivers match your filters</div>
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
              <th className="w-5 py-[11px] pr-2 pl-4">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                  className="size-[15px] cursor-pointer accent-[#2563eb]"
                />
              </th>
              <th className={th}>Driver</th>
              <th className={th}>Phone</th>
              <th className={th}>Status</th>
              <th className={th}>License Class</th>
              <th className={th}>License Expiry</th>
              <th className={th}>Duty Hours</th>
              <th className={th}>Current Assignment</th>
              <th className={th}>Base Depot</th>
              <th className={th}>Rating</th>
              <th className={`${th} text-right`}>Actions</th>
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
                  onClick={() => onRowClick(d)}
                  className="cursor-pointer border-b border-[#f0f2f5] hover:bg-[#f8fafc]"
                  style={{ background: selected ? "#f5f9ff" : "#fff" }}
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
                        <div className="text-[13px] font-bold whitespace-nowrap text-[#14171c]">{d.name}</div>
                        <div className="mt-px font-mono text-[11px] text-[#98a2b3]">{d.empId}</div>
                      </div>
                    </div>
                  </td>
                  <td className={td}>
                    <span className="font-mono text-[12.5px] whitespace-nowrap text-[#475467]">{d.phone}</span>
                  </td>
                  <td className={td}>
                    <StatusBadge status={d.status} />
                  </td>
                  <td className={td}>
                    <div className="flex max-w-[180px] flex-wrap gap-1">
                      {pills.map((p) => (
                        <ClassPill key={p} label={p} />
                      ))}
                      {more > 0 && <span className="self-center text-[11px] font-semibold text-[#98a2b3]">+{more}</span>}
                    </div>
                  </td>
                  <td className={td}>
                    <div className="text-xs font-medium whitespace-nowrap" style={{ color: lic.color, fontWeight: lic.fontWeight }}>
                      {lic.text}
                    </div>
                    <div className="font-mono text-[10.5px] text-[#98a2b3]">{d.licenseNo}</div>
                  </td>
                  <td className={td}>
                    <div className="flex min-w-[132px] flex-col gap-1.5">
                      <DutyBar label="Today" value={d.dutyToday} max={DUTY_DAY_LIMIT} />
                      <DutyBar label="Week" value={d.dutyWeek} max={DUTY_WEEK_LIMIT} />
                    </div>
                  </td>
                  <td className={td}>
                    {hasAssignment ? (
                      <a
                        href="#"
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          onAssignClick(d)
                        }}
                        className="text-[12.5px] font-semibold whitespace-nowrap text-[#2563eb]"
                      >
                        {d.assignVehicle}
                        <div className="text-[11px] font-normal text-[#98a2b3]">{d.assignRoute}</div>
                      </a>
                    ) : (
                      <span className="text-[12.5px] text-[#c3cad4]">—</span>
                    )}
                  </td>
                  <td className={td}>
                    <span className="text-[12.5px] whitespace-nowrap text-[#475467]">{d.depot}</span>
                  </td>
                  <td className={td}>
                    <RatingChip rating={d.rating} />
                  </td>
                  <td className={`${td} text-right`} onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex gap-[3px]">
                      <button
                        onClick={() => onRowClick(d)}
                        title="View / Edit"
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[#98a2b3] hover:bg-[#eef1f4] hover:text-[#344054]"
                      >
                        <Eye className="size-4" strokeWidth={1.8} />
                      </button>
                      <button
                        onClick={() => onRowClick(d)}
                        title="Edit"
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[#98a2b3] hover:bg-[#eef1f4] hover:text-[#344054]"
                      >
                        <Pencil className="size-4" strokeWidth={1.8} />
                      </button>
                      <button
                        onClick={() => onDeactivate(d)}
                        title="Deactivate"
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[#98a2b3] hover:bg-[#fbe9e9] hover:text-[#c0261c]"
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
