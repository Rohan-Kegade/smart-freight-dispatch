import { Pause, Pencil, Play, Square } from "lucide-react"
import { useTranslation } from "react-i18next"
import { DetailScreen } from "@/components/shell/DetailScreen"
import { ViewField, ViewSection } from "@/components/shell/ViewField"
import { StatusBadge } from "@/components/scheduled-route/StatusBadge"
import { RecurrenceSummary } from "@/components/scheduled-route/RecurrenceSummary"
import { formatDate, typeLabels } from "@/lib/vehicle-utils"
import type { Client } from "@/types/client"
import type { Driver } from "@/types/driver"
import type { ScheduledRoute } from "@/types/scheduled-route"
import type { Vehicle } from "@/types/vehicle"

interface ScheduledRouteDetailViewProps {
  route: ScheduledRoute
  client: Client | undefined
  vehicle: Vehicle | undefined
  driver: Driver | undefined
  nextOccurrence: string | null
  onBack: () => void
  onEdit: () => void
  onPause: (r: ScheduledRoute) => void
  onEnd: (r: ScheduledRoute) => void
  onReactivate: (r: ScheduledRoute) => void
}

export function ScheduledRouteDetailView({
  route,
  client,
  vehicle,
  driver,
  nextOccurrence,
  onBack,
  onEdit,
  onPause,
  onEnd,
  onReactivate,
}: ScheduledRouteDetailViewProps) {
  const { t } = useTranslation("contracts")
  const { t: tc } = useTranslation("common")

  return (
    <DetailScreen
      eyebrow={t("Scheduled Route")}
      title={route.routeName}
      badge={<StatusBadge status={route.status} />}
      onBack={onBack}
      actions={
        <>
          <button
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
          >
            <Pencil className="size-[14px]" strokeWidth={2} />
            {tc("edit")}
          </button>
          {route.status === "active" && (
            <button
              onClick={() => onPause(route)}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--status-amber-bg)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--status-amber-fg)] hover:bg-[var(--status-amber-bg)]"
            >
              <Pause className="size-[14px]" strokeWidth={2} />
              {t("Pause Route")}
            </button>
          )}
          {route.status === "paused" && (
            <button
              onClick={() => onReactivate(route)}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--status-green-bg)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--status-green-fg)] hover:bg-[var(--status-green-bg)]"
            >
              <Play className="size-[14px]" strokeWidth={2} />
              {t("Reactivate")}
            </button>
          )}
          {route.status !== "ended" && (
            <button
              onClick={() => onEnd(route)}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
            >
              <Square className="size-[14px]" strokeWidth={2} />
              {t("End Route")}
            </button>
          )}
        </>
      }
    >
      <ViewSection title={t("Route")}>
        <ViewField label={t("Client")} value={client?.companyName ?? null} />
        <ViewField label={t("Next Occurrence")} value={nextOccurrence ? formatDate(nextOccurrence) : null} />
        <ViewField label={t("Origin")} value={route.origin.address} full />
        <ViewField label={t("Destination")} value={route.destination.address} full />
      </ViewSection>

      <ViewSection title={t("Recurrence")}>
        <ViewField label={t("Recurrence")} value={<RecurrenceSummary recurrence={route.recurrence} />} full />
        <ViewField label={t("Start Date")} value={formatDate(route.recurrence.startDate)} />
        <ViewField label={t("End Date")} value={route.recurrence.endDate ? formatDate(route.recurrence.endDate) : t("Ongoing")} />
      </ViewSection>

      <ViewSection title={t("Cargo")}>
        <ViewField label={t("Cargo Type")} value={route.cargoDetails.cargoType || null} />
        <ViewField label={t("Cargo Category")} value={route.cargoDetails.categories.length > 0 ? route.cargoDetails.categories.map((c) => t(c)).join(", ") : null} />
        <ViewField label={t("Weight")} value={`${route.cargoDetails.weight} ${route.cargoDetails.weightUnit}`} />
        <ViewField label={t("Volume")} value={`${route.cargoDetails.volume} ${route.cargoDetails.volumeUnit}`} />
        <ViewField label={t("Special Handling Notes")} value={route.cargoDetails.specialHandlingNotes || null} full />
      </ViewSection>

      <ViewSection title={t("Default Assignment")}>
        <ViewField label={t("Default Vehicle")} value={vehicle?.regNo ?? t("Unassigned")} />
        <ViewField label={t("Default Driver")} value={driver?.name ?? t("Unassigned")} />
        <ViewField
          label={t("Fallback Vehicle Type")}
          value={route.defaultAssignment.fallbackVehicleType ? t(typeLabels[route.defaultAssignment.fallbackVehicleType]) : t("No fallback set")}
        />
      </ViewSection>

      <ViewSection title={t("Rate")}>
        <ViewField label={t("Rate Basis")} value={route.rateInfo.basis === "perTrip" ? t("Per Trip (flat)") : t("Per Km")} />
        <ViewField label={t("Rate (₹)")} value={`₹${route.rateInfo.rate}`} />
      </ViewSection>

      <ViewSection title={t("Record")}>
        <ViewField label={t("Created")} value={formatDate(route.createdAt)} />
        <ViewField label={t("Last Updated")} value={formatDate(route.updatedAt)} />
      </ViewSection>
    </DetailScreen>
  )
}
