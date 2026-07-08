import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import type { MilestoneFilter, PunctualityFilter } from "@/types/trip-tracking"
import type { VehicleType } from "@/types/vehicle"

interface ActiveFilterRowProps {
  fMilestone: MilestoneFilter
  onFMilestone: (value: MilestoneFilter) => void
  fPunct: PunctualityFilter
  onFPunct: (value: PunctualityFilter) => void
  fType: VehicleType | ""
  onFType: (value: VehicleType | "") => void
}

const milestoneDefs: { v: MilestoneFilter; l: string }[] = [
  { v: "all", l: "All stages" },
  { v: "pickup", l: "At Pickup" },
  { v: "transit", l: "In-Transit" },
  { v: "drop", l: "At Drop" },
]

const punctDefs: { v: PunctualityFilter; l: string; dot?: string }[] = [
  { v: "all", l: "All" },
  { v: "ontime", l: "On-time", dot: "#16a34a" },
  { v: "delayed", l: "Delayed", dot: "#dc2626" },
]

function chipClass(on: boolean, tone: "blue" | "green" | "red" = "blue") {
  if (!on) return "border border-[#dfe3e8] bg-white text-[#667085]"
  if (tone === "green") return "border border-[#16a34a] bg-[#e7f6ec] text-[#15803d]"
  if (tone === "red") return "border border-[#dc2626] bg-[#fbe9e9] text-[#c0261c]"
  return "border border-[#2563eb] bg-[#e6effd] text-[#1d4ed8]"
}

export function ActiveFilterRow({ fMilestone, onFMilestone, fPunct, onFPunct, fType, onFType }: ActiveFilterRowProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {milestoneDefs.map((m) => (
        <button
          key={m.v}
          onClick={() => onFMilestone(m.v)}
          className={cn("rounded-full px-3.5 py-[7px] text-xs font-bold whitespace-nowrap", chipClass(fMilestone === m.v))}
        >
          {m.l}
        </button>
      ))}

      <span className="hidden h-[22px] w-px bg-[#e0e4e9] min-[720px]:block" />

      {punctDefs.map((p) => {
        const on = fPunct === p.v
        const tone = p.v === "delayed" ? "red" : p.v === "ontime" ? "green" : "blue"
        return (
          <button
            key={p.v}
            onClick={() => onFPunct(p.v)}
            className={cn("inline-flex items-center gap-1.5 rounded-full px-3.5 py-[7px] text-xs font-bold whitespace-nowrap", chipClass(on, tone))}
          >
            {p.dot && <span className="size-[7px] flex-shrink-0 rounded-full" style={{ background: p.dot }} />}
            {p.l}
          </button>
        )
      })}

      <div className="min-w-[6px] flex-1" />

      <div className="relative inline-flex">
        <select
          value={fType}
          onChange={(e) => onFType(e.target.value as VehicleType | "")}
          className="appearance-none rounded-[10px] border border-[#e3e7ec] bg-white py-2.5 pr-[30px] pl-3 text-[12.5px] font-semibold text-[#344054]"
        >
          <option value="">All types</option>
          <option value="reefer">Refrigerated</option>
          <option value="flatbed">Flatbed</option>
          <option value="container">Container</option>
          <option value="mini">Mini Truck</option>
          <option value="van">Van</option>
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-[13px] -translate-y-1/2 text-[#98a2b3]" strokeWidth={2.2} />
      </div>
    </div>
  )
}
