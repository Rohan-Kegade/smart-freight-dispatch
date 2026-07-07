import { compliancePillForStatus } from "@/lib/vehicle-utils"
import type { ComplianceStatus } from "@/types/vehicle"

interface CompliancePillProps {
  status: ComplianceStatus
}

export function CompliancePill({ status }: CompliancePillProps) {
  const meta = compliancePillForStatus(status)
  return (
    <span
      className="rounded-md px-2 py-0.5 text-[11px] font-bold whitespace-nowrap"
      style={{ background: meta.bg, color: meta.color }}
    >
      {meta.label}
    </span>
  )
}
