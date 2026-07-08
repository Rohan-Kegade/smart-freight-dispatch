import { dutyColor, dutyTextColor } from "@/lib/driver-utils"

interface DutyBarProps {
  label: string
  value: number
  max: number
}

export function DutyBar({ label, value, max }: DutyBarProps) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div>
      <div className="mb-[3px] flex items-center justify-between gap-1.5">
        <span className="text-[10.5px] font-semibold text-[var(--text-subtle)]">{label}</span>
        <span className="font-mono text-[10.5px] font-bold" style={{ color: dutyTextColor(value, max) }}>
          {value}/{max}h
        </span>
      </div>
      <div className="relative h-1.5 overflow-hidden rounded-full bg-[var(--border-subtle)]">
        <div className="absolute top-0 left-0 h-full rounded-full" style={{ width: `${pct}%`, background: dutyColor(value, max) }} />
      </div>
    </div>
  )
}
