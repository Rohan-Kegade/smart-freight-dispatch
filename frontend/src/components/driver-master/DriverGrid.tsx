import { MapPin } from "lucide-react"
import { useTranslation } from "react-i18next"
import { ClassPill } from "@/components/driver-master/ClassPill"
import { DriverAvatar } from "@/components/driver-master/DriverAvatar"
import { DutyBar } from "@/components/driver-master/DutyBar"
import { RatingChip } from "@/components/driver-master/RatingChip"
import { StatusBadge } from "@/components/driver-master/StatusBadge"
import { dateCellMeta, driverTags, dutyWeekLimit } from "@/lib/driver-utils"
import type { Driver } from "@/types/driver"

interface DriverGridProps {
  drivers: Driver[]
  onCardClick: (d: Driver) => void
}

export function DriverGrid({ drivers, onCardClick }: DriverGridProps) {
  const { t } = useTranslation("drivers")
  if (drivers.length === 0) {
    return (
      <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[var(--text-subtle)]">
        <div className="text-sm font-bold text-[var(--text-muted)]">{t("No drivers match your filters")}</div>
        <div className="mt-1 text-[12.5px]">{t("Try clearing search or filters.")}</div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 min-[1200px]:grid-cols-3">
      {drivers.map((d) => {
        const tags = driverTags(d)
        const pills = tags.slice(0, 3)
        const more = tags.length - 3
        const lic = dateCellMeta(d.licenseExpiry)

        return (
          <div
            key={d.id}
            onClick={() => onCardClick(d)}
            className="flex cursor-pointer flex-col gap-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 transition-shadow hover:border-[var(--border-default)] hover:shadow-[0_4px_16px_rgba(16,24,40,.08)]"
          >
            <div className="flex items-start gap-3">
              <DriverAvatar id={d.id} initials={d.initials} size={46} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="truncate text-[15px] font-extrabold tracking-tight">{d.name}</div>
                  <StatusBadge status={d.status} />
                </div>
                <div className="mt-[3px] flex items-center gap-2">
                  <span className="font-mono text-[11px] text-[var(--text-subtle)]">{d.empId}</span>
                  <span className="text-[var(--text-subtle)]">·</span>
                  <span className="font-mono text-[11px] text-[var(--text-subtle)]">{d.phone}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {pills.map((p) => (
                <ClassPill key={p} label={p} />
              ))}
              {more > 0 && <span className="self-center text-[11px] font-semibold text-[var(--text-subtle)]">+{more}</span>}
            </div>

            <div className="border-t border-b border-[var(--border-subtle)] py-2.5">
              <DutyBar label={t("Duty this week")} value={d.dutyWeek} max={dutyWeekLimit()} />
            </div>

            <div className="flex items-center justify-between gap-2.5">
              <div className="min-w-0">
                <div className="text-[10px] font-semibold tracking-[.04em] text-[var(--text-subtle)] uppercase">{t("License")}</div>
                <div className="mt-0.5 text-[12.5px] font-medium" style={{ color: lic.color, fontWeight: lic.fontWeight }}>
                  {lic.text}
                </div>
              </div>
              <RatingChip rating={d.rating} />
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[var(--text-subtle)]">
              <MapPin className="size-[13px]" strokeWidth={1.9} />
              {d.depot}
            </div>
          </div>
        )
      })}
    </div>
  )
}
