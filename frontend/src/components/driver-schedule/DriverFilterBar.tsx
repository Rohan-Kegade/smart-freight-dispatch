import type { ReactNode } from "react"
import { ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { driverDepotOptions } from "@/lib/mock-data/driver-schedule"
import { classOrder, driverStatusMeta } from "@/lib/driver-schedule-utils"
import type { DriverCurrentStatus, DriverGroupBy, LicenseClass } from "@/types/driver-schedule"
import type { ZoomLevel } from "@/types/schedule"

interface DriverFilterBarProps {
  classFilter: Partial<Record<LicenseClass, boolean>>
  onToggleClass: (c: LicenseClass) => void
  statusFilter: Partial<Record<DriverCurrentStatus, boolean>>
  onToggleStatus: (s: DriverCurrentStatus) => void
  depot: string
  onDepotChange: (value: string) => void
  search: string
  onSearchChange: (value: string) => void
  groupBy: DriverGroupBy
  onGroupByChange: (value: DriverGroupBy) => void
  zoom: ZoomLevel
  onZoomChange: (value: ZoomLevel) => void
  onToday: () => void
  onPrev: () => void
  onNext: () => void
  hasCustomRange: boolean
  customStart: string
  onCustomStartChange: (value: string) => void
  customEnd: string
  onCustomEndChange: (value: string) => void
}

const statusOrder: DriverCurrentStatus[] = ["idle", "scheduled", "onduty", "onleave", "inactive"]
const zoomDefs: { v: ZoomLevel; l: string }[] = [
  { v: "hour", l: "Hour" },
  { v: "day", l: "Day" },
  { v: "week", l: "Week" },
]
const groupByDefs: { v: DriverGroupBy; l: string }[] = [
  { v: "depot", l: "By Depot" },
  { v: "class", l: "By License" },
]

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-[11px] py-1.5 text-[12.5px] font-bold whitespace-nowrap transition-colors",
        active ? "border-[#2563eb] bg-[#e6effd] text-[#1d4ed8]" : "border-[#dfe3e8] bg-white text-[#667085] hover:border-[#c9d0d9] hover:bg-[#f2f5fa]"
      )}
    >
      {children}
    </button>
  )
}

export function DriverFilterBar({
  classFilter,
  onToggleClass,
  statusFilter,
  onToggleStatus,
  depot,
  onDepotChange,
  search,
  onSearchChange,
  groupBy,
  onGroupByChange,
  zoom,
  onZoomChange,
  onToday,
  onPrev,
  onNext,
  hasCustomRange,
  customStart,
  onCustomStartChange,
  customEnd,
  onCustomEndChange,
}: DriverFilterBarProps) {
  return (
    <div className="sticky top-[60px] z-40 flex flex-wrap items-center gap-2.5 border-b border-[#e6e9ee] bg-[#f8fafb]/[.94] px-4 py-2.5 backdrop-blur-md sm:top-[61px] sm:px-6">
      <div className="flex flex-wrap items-center gap-[7px]">
        <span className="text-[10.5px] font-bold tracking-[.06em] text-[#98a2b3] uppercase">License</span>
        {classOrder.map((c) => (
          <Chip key={c} active={!!classFilter[c]} onClick={() => onToggleClass(c)}>
            {c}
          </Chip>
        ))}
      </div>

      <span className="hidden h-[22px] w-px bg-[#e0e4e9] min-[1100px]:block" />

      <div className="flex flex-wrap items-center gap-[7px]">
        <span className="text-[10.5px] font-bold tracking-[.06em] text-[#98a2b3] uppercase">Status</span>
        {statusOrder.map((s) => (
          <Chip key={s} active={!!statusFilter[s]} onClick={() => onToggleStatus(s)}>
            <span className="size-[7px] flex-shrink-0 rounded-full" style={{ background: driverStatusMeta[s].dot }} />
            {driverStatusMeta[s].label}
          </Chip>
        ))}
      </div>

      <div className="min-w-2 flex-1" />

      <div className="relative hidden min-[900px]:inline-flex">
        <select
          value={depot}
          onChange={(e) => onDepotChange(e.target.value)}
          className="appearance-none rounded-[10px] border border-[#e3e7ec] bg-white py-2 pr-8 pl-3 text-[12.5px] font-semibold text-[#344054]"
        >
          {driverDepotOptions.map((o) => (
            <option key={o.v} value={o.v}>
              {o.l}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-[11px] size-3.5 -translate-y-1/2 text-[#98a2b3]" strokeWidth={2.2} />
      </div>

      <div className="inline-flex w-full items-center gap-[7px] rounded-[10px] border border-[#e3e7ec] bg-white px-[11px] py-2 sm:w-[168px]">
        <Search className="size-[15px] flex-shrink-0 text-[#98a2b3]" strokeWidth={2} />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Driver name or ID…"
          className="w-full border-none bg-transparent text-[13px] text-[#14171c] outline-none"
        />
      </div>

      <div className="inline-flex gap-0.5 rounded-[10px] bg-[#eef1f4] p-[3px]">
        {groupByDefs.map((g) => (
          <button
            key={g.v}
            onClick={() => onGroupByChange(g.v)}
            className={cn(
              "rounded-[7px] px-3 py-1.5 text-[12.5px] font-bold whitespace-nowrap",
              groupBy === g.v ? "bg-white text-[#14171c] shadow-[0_1px_2px_rgba(16,24,40,.12)]" : "bg-transparent text-[#8b96a5]"
            )}
          >
            {g.l}
          </button>
        ))}
      </div>

      <div className="inline-flex gap-0.5 rounded-[10px] bg-[#eef1f4] p-[3px]">
        {zoomDefs.map((z) => (
          <button
            key={z.v}
            onClick={() => onZoomChange(z.v)}
            className={cn(
              "rounded-[7px] px-3 py-1.5 text-[12.5px] font-bold",
              zoom === z.v ? "bg-white text-[#14171c] shadow-[0_1px_2px_rgba(16,24,40,.12)]" : "bg-transparent text-[#8b96a5]"
            )}
          >
            {z.l}
          </button>
        ))}
      </div>

      <div className="inline-flex items-center gap-1.5">
        <button onClick={onToday} className="rounded-[10px] border border-[#e3e7ec] bg-white px-[13px] py-2 text-[12.5px] font-bold text-[#344054] hover:bg-[#f4f6f8]">
          Today
        </button>
        <div className="inline-flex gap-0.5">
          <button
            onClick={onPrev}
            title="Earlier"
            className="flex size-[34px] items-center justify-center rounded-[9px] border border-[#e3e7ec] bg-white text-[#475467] hover:bg-[#f4f6f8]"
          >
            <ChevronLeft className="size-4" strokeWidth={2.2} />
          </button>
          <button
            onClick={onNext}
            title="Later"
            className="flex size-[34px] items-center justify-center rounded-[9px] border border-[#e3e7ec] bg-white text-[#475467] hover:bg-[#f4f6f8]"
          >
            <ChevronRight className="size-4" strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {hasCustomRange && (
        <div className="inline-flex items-center gap-1.5">
          <input
            type="date"
            value={customStart}
            onChange={(e) => onCustomStartChange(e.target.value)}
            className="rounded-[9px] border border-[#e3e7ec] bg-white px-[9px] py-[7px] text-xs text-[#344054]"
          />
          <span className="text-xs text-[#98a2b3]">→</span>
          <input
            type="date"
            value={customEnd}
            onChange={(e) => onCustomEndChange(e.target.value)}
            className="rounded-[9px] border border-[#e3e7ec] bg-white px-[9px] py-[7px] text-xs text-[#344054]"
          />
        </div>
      )}
    </div>
  )
}
