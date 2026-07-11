import { useTranslation } from "react-i18next"
import { compliancePillForStatus } from "@/lib/driver-utils"
import type { ComplianceStatus } from "@/types/driver"

interface CompliancePillProps {
  status: ComplianceStatus
}

export function CompliancePill({ status }: CompliancePillProps) {
  const { t } = useTranslation("drivers")
  const meta = compliancePillForStatus(status)
  return (
    <span
      className="rounded-md px-2 py-0.5 text-[11px] font-bold whitespace-nowrap"
      style={{ background: meta.bg, color: meta.color }}
    >
      {t(meta.label)}
    </span>
  )
}
