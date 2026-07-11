import { ChevronDown } from "lucide-react"
import { useTranslation } from "react-i18next"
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
  { v: "ontime", l: "On-time", dot: "var(--status-green-dot)" },
  { v: "delayed", l: "Delayed", dot: "var(--status-red-dot)" },
]

function chipClass(on: boolean, tone: "blue" | "green" | "red" = "blue") {
  if (!on) return "border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-muted)]"
  if (tone === "green") return "border border-[var(--status-green-dot)] bg-[var(--status-green-bg)] text-[var(--status-green-fg)]"
  if (tone === "red") return "border border-[var(--status-red-dot)] bg-[var(--status-red-bg)] text-[var(--status-red-fg)]"
  return "border border-[var(--status-blue-dot)] bg-[var(--status-blue-bg)] text-[var(--status-blue-fg)]"
}

export function ActiveFilterRow({ fMilestone, onFMilestone, fPunct, onFPunct, fType, onFType }: ActiveFilterRowProps) {
  const { t } = useTranslation("tripTracking")
  const { t: tc } = useTranslation("common")
  return (
    <div className="flex flex-wrap items-center gap-2">
      {milestoneDefs.map((m) => (
        <button
          key={m.v}
          onClick={() => onFMilestone(m.v)}
          className={cn("rounded-full px-3.5 py-[7px] text-xs font-bold whitespace-nowrap", chipClass(fMilestone === m.v))}
        >
          {t(m.l)}
        </button>
      ))}

      <span className="hidden h-[22px] w-px bg-[var(--border-subtle)] min-[720px]:block" />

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
            {p.v === "all" ? tc("all") : t(p.l)}
          </button>
        )
      })}

      <div className="min-w-[6px] flex-1" />

      <div className="relative inline-flex">
        <select
          value={fType}
          onChange={(e) => onFType(e.target.value as VehicleType | "")}
          className="appearance-none rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] py-2.5 pr-[30px] pl-3 text-[12.5px] font-semibold text-[var(--text-body)]"
        >
          <option value="">{t("All types")}</option>
          <option value="reefer">{t("Refrigerated")}</option>
          <option value="flatbed">{t("Flatbed")}</option>
          <option value="container">{t("Container")}</option>
          <option value="mini">{t("Mini Truck")}</option>
          <option value="van">{t("Van")}</option>
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-[13px] -translate-y-1/2 text-[var(--text-subtle)]" strokeWidth={2.2} />
      </div>
    </div>
  )
}
