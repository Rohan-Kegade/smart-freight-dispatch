import { statusMeta } from "@/lib/vehicle-utils"
import type { VehicleStatus } from "@/types/vehicle"

interface StatusBadgeProps {
  status: VehicleStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const meta = statusMeta[status]
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full py-[3px] pr-[9px] pl-[7px] text-[11px] font-bold whitespace-nowrap"
      style={{ background: meta.bg, color: meta.color }}
    >
      <span className="size-1.5 rounded-full" style={{ background: meta.dot }} />
      {meta.label}
    </span>
  )
}
