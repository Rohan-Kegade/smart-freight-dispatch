import { useTranslation } from "react-i18next"
import { clientStatusMeta } from "@/lib/client-utils"
import type { ClientStatus } from "@/types/client"

interface StatusBadgeProps {
  status: ClientStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { t } = useTranslation("clients")
  const meta = clientStatusMeta[status]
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
