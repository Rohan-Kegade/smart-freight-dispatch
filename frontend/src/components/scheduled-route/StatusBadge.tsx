import { useTranslation } from "react-i18next"
import { routeStatusMeta } from "@/lib/scheduled-route-utils"
import type { ScheduledRouteStatus } from "@/types/scheduled-route"

interface StatusBadgeProps {
  status: ScheduledRouteStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { t } = useTranslation("contracts")
  const meta = routeStatusMeta[status]
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full py-[3px] pr-[9px] pl-[7px] text-[11px] font-bold whitespace-nowrap"
      style={{ background: meta.bg, color: meta.color }}
    >
      <span className="size-1.5 rounded-full" style={{ background: meta.dot }} />
      {t(meta.label)}
    </span>
  )
}
