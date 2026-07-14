import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { statusMeta, typeLabels } from "@/lib/vehicle-utils"
import { VEHICLE_TYPE_VISUALS } from "@/lib/fleetYardLayout"
import type { VehicleStatus, VehicleType } from "@/types/vehicle"

const VEHICLE_TYPES: VehicleType[] = ["mini", "flatbed", "reefer", "container", "van"]
// Inactive vehicles never appear in the yard (useFleetYard filters them out at load), so there's
// nothing for an "inactive" chip here to toggle.
const VEHICLE_STATUSES: VehicleStatus[] = ["idle", "ontrip", "maintenance"]

interface FleetYardFiltersProps {
  typeFilter: Record<VehicleType, boolean>
  onToggleType: (type: VehicleType) => void
  statusFilter: Record<VehicleStatus, boolean>
  onToggleStatus: (status: VehicleStatus) => void
}

function Chip({ active, dot, label, onClick }: { active: boolean; dot: string; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-[7px] rounded-full border px-3 py-[7px] text-[12.5px] font-semibold whitespace-nowrap transition-colors",
        active ? "border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-heading)]" : "border-[var(--border-subtle)] bg-transparent text-[var(--text-subtle)]"
      )}
    >
      <span className="size-[9px] flex-shrink-0 rounded-full" style={{ background: active ? dot : "var(--status-grey-light-dot)" }} />
      {label}
    </button>
  )
}

export function FleetYardFilters({ typeFilter, onToggleType, statusFilter, onToggleStatus }: FleetYardFiltersProps) {
  const { t } = useTranslation("fleetYard")
  const { t: tf } = useTranslation("fleet")

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[10.5px] font-bold tracking-[.1em] text-[var(--text-subtle)] uppercase">{t("Type")}</span>
        <div className="flex flex-wrap gap-[7px]">
          {VEHICLE_TYPES.map((type) => (
            <Chip key={type} active={typeFilter[type]} dot={VEHICLE_TYPE_VISUALS[type].top} label={tf(typeLabels[type])} onClick={() => onToggleType(type)} />
          ))}
        </div>
      </div>

      <span className="hidden h-5 w-px bg-[var(--border-subtle)] sm:block" />

      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[10.5px] font-bold tracking-[.1em] text-[var(--text-subtle)] uppercase">{t("Status")}</span>
        <div className="flex flex-wrap gap-[7px]">
          {VEHICLE_STATUSES.map((status) => (
            <Chip key={status} active={statusFilter[status]} dot={statusMeta[status].dot} label={tf(statusMeta[status].label)} onClick={() => onToggleStatus(status)} />
          ))}
        </div>
      </div>
    </div>
  )
}
