import { useTranslation } from "react-i18next"
import { ViewOverlay } from "@/components/shell/ViewOverlay"
import { ViewField, ViewSection } from "@/components/shell/ViewField"
import { StatusBadge } from "@/components/vehicle-master/StatusBadge"
import { CargoPill } from "@/components/vehicle-master/CargoPill"
import { formatDate, statusMeta, typeLabels } from "@/lib/vehicle-utils"
import type { Vehicle } from "@/types/vehicle"

interface VehicleViewModalProps {
  vehicle: Vehicle | null
  onClose: () => void
  onEdit: () => void
}

export function VehicleViewModal({ vehicle, onClose, onEdit }: VehicleViewModalProps) {
  const { t } = useTranslation("fleet")
  const { t: tc } = useTranslation("common")

  if (!vehicle) return null

  return (
    <ViewOverlay
      open={!!vehicle}
      onClose={onClose}
      onEdit={onEdit}
      editLabel={tc("edit")}
      eyebrow={t("Vehicle Detail")}
      title={vehicle.regNo}
      badge={<StatusBadge status={vehicle.status} />}
    >
      <ViewSection title={t("Overview")}>
        <ViewField label={t("Type")} value={t(typeLabels[vehicle.type])} />
        <ViewField label={t("Status")} value={t(statusMeta[vehicle.status].label)} />
        <ViewField label={t("Make & Model")} value={`${vehicle.make} ${vehicle.model}`} />
        <ViewField label={t("Year")} value={vehicle.year} />
        <ViewField label={t("Ownership")} value={vehicle.ownership} />
        <ViewField label={t("Location")} value={vehicle.location} />
        <ViewField label={t("Driver")} value={vehicle.driver ?? t("Unassigned")} />
      </ViewSection>

      <ViewSection title={t("Capacity & Compatibility")}>
        <ViewField label={t("Capacity")} value={`${vehicle.maxWeight} t · ${vehicle.maxVolume} cbm`} />
        <ViewField label={t("Dimensions (L × W × H)")} value={vehicle.l || vehicle.w || vehicle.h ? `${vehicle.l || "—"} × ${vehicle.w || "—"} × ${vehicle.h || "—"}` : null} />
        <ViewField label={t("Tail Lift")} value={vehicle.tailLift ? t("Yes") : t("No")} />
        <ViewField label={t("GPS")} value={vehicle.gps ? t("Yes") : t("No")} />
        {vehicle.tempRange && <ViewField label={t("Temperature Range")} value={vehicle.tempRange} />}
        <ViewField
          full
          label={t("Cargo Compatibility")}
          value={
            vehicle.cargo.length > 0 ? (
              <div className="mt-1 flex flex-wrap gap-1">
                {vehicle.cargo.map((c) => (
                  <CargoPill key={c} label={c} />
                ))}
              </div>
            ) : null
          }
        />
      </ViewSection>

      <ViewSection title={t("Compliance & Documents")}>
        <ViewField label={t("RC Expiry")} value={formatDate(vehicle.rcExpiry)} />
        <ViewField label={t("Insurance Policy")} value={vehicle.insPolicy} />
        <ViewField label={t("Insurance Expiry")} value={formatDate(vehicle.insExpiry)} />
        <ViewField label={t("Fitness Expiry")} value={formatDate(vehicle.fitnessExpiry)} />
        <ViewField label={t("Permit")} value={`${vehicle.permitType} · ${formatDate(vehicle.permitExpiry)}`} />
        <ViewField label={t("PUC Expiry")} value={formatDate(vehicle.pucExpiry)} />
      </ViewSection>

      <ViewSection title={t("Maintenance")}>
        <ViewField label={t("Last Service")} value={formatDate(vehicle.lastServiceDate)} />
        <ViewField label={t("Last Odometer")} value={vehicle.lastOdo ? `${vehicle.lastOdo.toLocaleString()} km` : null} />
        <ViewField label={t("Next Service")} value={formatDate(vehicle.nextServiceDate)} />
        <ViewField label={t("Next Due")} value={vehicle.nextKm ? `${vehicle.nextKm.toLocaleString()} km` : null} />
        {vehicle.maintHistory.length > 0 && (
          <div className="col-span-full mt-1 flex flex-col gap-2">
            {vehicle.maintHistory.map((m, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-page)] px-3 py-2 text-[12.5px]">
                <div>
                  <span className="font-semibold text-[var(--text-heading)]">{m.type}</span>
                  <span className="ml-2 text-[var(--text-subtle)]">{formatDate(m.date)}</span>
                  {m.notes && <div className="text-[var(--text-subtle)]">{m.notes}</div>}
                </div>
                <span className="font-mono font-semibold text-[var(--text-body)]">{m.cost}</span>
              </div>
            ))}
          </div>
        )}
      </ViewSection>

      <ViewSection title={t("Utilization")}>
        <ViewField label={t("Total Trips")} value={vehicle.util.trips} />
        <ViewField label={t("Distance Covered")} value={`${vehicle.util.km.toLocaleString()} km`} />
        <ViewField label={t("Idle Days")} value={vehicle.util.idleDays} />
        {vehicle.trips.length > 0 && (
          <div className="col-span-full mt-1 flex flex-col gap-2">
            {vehicle.trips.slice(0, 5).map((tr, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-page)] px-3 py-2 text-[12.5px]">
                <div>
                  <span className="font-semibold text-[var(--text-heading)]">{tr.route}</span>
                  <span className="ml-2 text-[var(--text-subtle)]">{formatDate(tr.date)}</span>
                  <div className="text-[var(--text-subtle)]">
                    {tr.driver} · {tr.distance}
                  </div>
                </div>
                <span
                  className="text-[11.5px] font-bold"
                  style={{ color: tr.status === "Delayed" ? "var(--status-red-fg)" : "var(--status-green-fg)" }}
                >
                  {tr.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </ViewSection>
    </ViewOverlay>
  )
}
