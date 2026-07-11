import { useTranslation } from "react-i18next"
import { classColor } from "@/lib/driver-utils"

interface ClassPillProps {
  label: string
}

export function ClassPill({ label }: ClassPillProps) {
  const { t } = useTranslation("drivers")
  const c = classColor(label)
  return (
    <span
      className="rounded-md px-[7px] py-0.5 text-[10.5px] font-semibold whitespace-nowrap"
      style={{ background: c.bg, color: c.color }}
    >
      {t(label)}
    </span>
  )
}
