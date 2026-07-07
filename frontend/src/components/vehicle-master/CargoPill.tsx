import { cargoColor } from "@/lib/vehicle-utils"

interface CargoPillProps {
  label: string
}

export function CargoPill({ label }: CargoPillProps) {
  const c = cargoColor(label)
  return (
    <span
      className="rounded-md px-[7px] py-0.5 text-[10.5px] font-semibold whitespace-nowrap"
      style={{ background: c.bg, color: c.color }}
    >
      {label}
    </span>
  )
}
