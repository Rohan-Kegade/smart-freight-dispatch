import { useTranslation } from "react-i18next"
import { CargoPill } from "@/components/vehicle-master/CargoPill"
import { CompliancePill } from "@/components/vehicle-master/CompliancePill"
import { StatusBadge } from "@/components/vehicle-master/StatusBadge"
import { VehicleTypeIcon } from "@/components/vehicle-master/VehicleTypeIcon"
import { typeLabels, vehicleCompliance } from "@/lib/vehicle-utils"
import type { Vehicle } from "@/types/vehicle"

interface VehicleGridProps {
  vehicles: Vehicle[]
  onCardClick: (v: Vehicle) => void
}

export function VehicleGrid({ vehicles, onCardClick }: VehicleGridProps) {
  const { t } = useTranslation("fleet")
  if (vehicles.length === 0) {
    return (
      <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[var(--text-subtle)]">
        <div className="text-sm font-bold text-[var(--text-muted)]">{t("No vehicles match your filters")}</div>
        <div className="mt-1 text-[12.5px]">{t("Try clearing search or filters.")}</div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 min-[1200px]:grid-cols-3">
      {vehicles.map((v) => {
        const compliance = vehicleCompliance(v)
        const pills = v.cargo.slice(0, 2)
        const more = v.cargo.length - 2

        return (
          <div
            key={v.id}
            onClick={() => onCardClick(v)}
            className="flex cursor-pointer flex-col gap-2.5 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-[15px] transition-shadow hover:border-[var(--border-default)] hover:shadow-[0_4px_16px_rgba(16,24,40,.08)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-[9px]">
                <span className="flex size-[34px] flex-shrink-0 items-center justify-center rounded-lg bg-[var(--surface-page)] text-[var(--text-body)]">
                  <VehicleTypeIcon type={v.type} size={19} />
                </span>
                <div className="min-w-0">
                  <div className="font-mono text-[13.5px] font-semibold">{v.regNo}</div>
                  <div className="truncate text-[11px] text-[var(--text-subtle)]">
                    {t(typeLabels[v.type])} · {v.make} {v.model}
                  </div>
                </div>
              </div>
              <StatusBadge status={v.status} />
            </div>

            <div className="flex gap-4 border-t border-b border-[var(--border-subtle)] py-2.5">
              <div>
                <div className="text-[10px] font-semibold tracking-[.04em] text-[var(--text-subtle)] uppercase">{t("Capacity")}</div>
                <div className="mt-0.5 text-[12.5px] text-[var(--text-body)]">{v.maxWeight} t</div>
              </div>
              <div>
                <div className="text-[10px] font-semibold tracking-[.04em] text-[var(--text-subtle)] uppercase">{t("Base")}</div>
                <div className="mt-0.5 text-[12.5px] text-[var(--text-body)]">{v.location}</div>
              </div>
              <div>
                <div className="text-[10px] font-semibold tracking-[.04em] text-[var(--text-subtle)] uppercase">{t("Compliance")}</div>
                <div className="mt-[3px]">
                  <CompliancePill status={compliance} />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {pills.map((p) => (
                <CargoPill key={p} label={p} />
              ))}
              {more > 0 && <span className="self-center text-[11px] font-semibold text-[var(--text-subtle)]">+{more}</span>}
            </div>
          </div>
        )
      })}
    </div>
  )
}
