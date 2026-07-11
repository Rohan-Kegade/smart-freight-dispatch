import { useTranslation } from "react-i18next"
import { clientTypeMeta } from "@/lib/client-utils"
import type { ClientType } from "@/types/client"

interface TypeBadgeProps {
  type: ClientType
}

export function TypeBadge({ type }: TypeBadgeProps) {
  const { t } = useTranslation("clients")
  const meta = clientTypeMeta[type]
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
