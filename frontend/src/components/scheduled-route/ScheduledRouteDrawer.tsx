import { useState } from "react"
import { ArrowLeft, Pause, Play, Square, Trash2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { StatusBadge } from "@/components/scheduled-route/StatusBadge"
import { RouteInfoTab } from "@/components/scheduled-route/tabs/RouteInfoTab"
import { RecurrenceAssignmentTab } from "@/components/scheduled-route/tabs/RecurrenceAssignmentTab"
import { RateTab } from "@/components/scheduled-route/tabs/RateTab"
import { ExceptionsTab } from "@/components/scheduled-route/tabs/ExceptionsTab"
import { UpcomingInstancesTab } from "@/components/scheduled-route/tabs/UpcomingInstancesTab"
import { ConfirmDialog } from "@/components/shell/ConfirmDialog"
import type { UseScheduledRouteMaster } from "@/hooks/useScheduledRouteMaster"
import type { ScheduledRouteDrawerTab } from "@/types/scheduled-route"

interface ScheduledRouteDrawerProps {
  sm: UseScheduledRouteMaster
}

export function ScheduledRouteDrawer({ sm }: ScheduledRouteDrawerProps) {
  const { t } = useTranslation("contracts")
  const { t: tc } = useTranslation("common")
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  if (!sm.drawerOpen || !sm.selectedRoute) return null

  const { rf, selectedRoute } = sm
  const canDelete = sm.upcomingInstances.every((i) => i.status === "scheduled" || i.status === "cancelled")

  const tabs: { key: ScheduledRouteDrawerTab; label: string }[] = [
    { key: "info", label: t("Route Info") },
    { key: "recurrence", label: t("Recurrence & Assignment") },
    { key: "rate", label: t("Rate") },
    { key: "exceptions", label: t("Exceptions") },
    { key: "instances", label: t("Upcoming Instances") },
  ]

  const hasErrors = Object.keys(rf.errors).length > 0
  const client = sm.clientById.get(rf.form.clientId)
  const defaultVehicle = rf.form.defaultVehicleId ? sm.vehicleById.get(rf.form.defaultVehicleId) : undefined

  return (
    <div className="flex flex-col rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-[22px] py-[18px]">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={sm.closeDrawer}
            className="flex size-[34px] flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)]"
          >
            <ArrowLeft className="size-[17px]" strokeWidth={2} />
          </button>
          <div className="min-w-0">
            <div className="text-[11px] font-bold tracking-[.06em] text-[var(--text-subtle)] uppercase">{t("Scheduled Route")}</div>
            <div className="mt-[5px] flex items-center gap-2.5">
              <h2 className="m-0 truncate text-lg font-extrabold tracking-tight">{rf.form.routeName}</h2>
              <StatusBadge status={rf.form.status} />
            </div>
          </div>
        </div>
        <button
          onClick={() => setConfirmDeleteOpen(true)}
          disabled={!canDelete}
          title={canDelete ? tc("delete") : t("Can't delete — this route already has in-transit or completed trips")}
          className="flex size-[34px] flex-shrink-0 items-center justify-center rounded-lg border border-[var(--status-red-bg)] bg-[var(--surface-card)] text-[var(--status-red-fg)] hover:bg-[var(--status-red-bg)] disabled:pointer-events-none disabled:opacity-30"
        >
          <Trash2 className="size-[16px]" strokeWidth={2} />
        </button>
      </div>

      <div className="flex flex-shrink-0 gap-0.5 overflow-x-auto border-b border-[var(--border-subtle)] px-4">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => sm.setActiveTab(t.key)}
            className={cn(
              "border-none bg-transparent px-3 py-[13px] text-[13px] font-bold whitespace-nowrap",
              sm.activeTab === t.key ? "text-[var(--status-blue-dot)] shadow-[inset_0_-2px_0_#2563eb]" : "text-[var(--text-subtle)]"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="px-[22px] py-5">
        {sm.activeTab === "info" && <RouteInfoTab form={rf.form} errors={rf.errors} setFormField={rf.setFormField} toggleCategory={rf.toggleCategory} clients={sm.clients} />}
        {sm.activeTab === "recurrence" && (
          <RecurrenceAssignmentTab
            form={rf.form}
            errors={rf.errors}
            setFormField={rf.setFormField}
            toggleDayOfWeek={rf.toggleDayOfWeek}
            vehicles={sm.vehicles}
            drivers={sm.drivers}
            conflictWarnings={sm.conflictWarnings}
          />
        )}
        {sm.activeTab === "rate" && <RateTab form={rf.form} setFormField={rf.setFormField} client={client} defaultVehicle={defaultVehicle} onToast={sm.showToast} />}
        {sm.activeTab === "exceptions" && (
          <ExceptionsTab
            route={selectedRoute}
            vehicles={sm.vehicles}
            drivers={sm.drivers}
            onAdd={(exc) => sm.addRouteException(selectedRoute.id, exc)}
            onRemove={(excId) => sm.removeRouteException(selectedRoute.id, excId)}
          />
        )}
        {sm.activeTab === "instances" && <UpcomingInstancesTab instances={sm.upcomingInstances} vehicleById={sm.vehicleById} driverById={sm.driverById} />}
      </div>

      <div className="flex flex-shrink-0 flex-col gap-2.5 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-[22px] py-3.5">
        <div className="flex items-center justify-between gap-3">
          {hasErrors ? (
            <span className="text-xs font-semibold text-[var(--status-red-fg)]">{t("{{count}} field(s) need attention", { count: Object.keys(rf.errors).length })}</span>
          ) : (
            <span className="text-xs text-[var(--text-subtle)]">{t("Changes apply on save")}</span>
          )}
          <div className="flex flex-shrink-0 gap-[9px]">
            <button onClick={sm.closeDrawer} className="rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]">
              {tc("cancel")}
            </button>
            <button
              onClick={sm.saveDrawer}
              disabled={rf.submitting}
              className="rounded-[10px] border-none bg-[var(--status-blue-dot)] px-[18px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {rf.submitting ? tc("saving") : t("Save Changes")}
            </button>
          </div>
        </div>
        {selectedRoute.status !== "ended" && (
          <div className="flex flex-wrap gap-[9px] border-t border-[var(--border-subtle)] pt-2.5">
            {selectedRoute.status === "active" && (
              <button
                onClick={() => sm.pause(selectedRoute)}
                className="inline-flex items-center gap-1.5 rounded-[9px] border border-[var(--status-amber-bg)] bg-[var(--status-amber-bg)] px-3 py-2 text-[12.5px] font-bold text-[var(--status-amber-fg)]"
              >
                <Pause className="size-[14px]" strokeWidth={2} />
                {t("Pause Route")}
              </button>
            )}
            {selectedRoute.status === "paused" && (
              <button
                onClick={() => sm.reactivate(selectedRoute)}
                className="inline-flex items-center gap-1.5 rounded-[9px] border border-[var(--status-green-bg)] bg-[var(--status-green-bg)] px-3 py-2 text-[12.5px] font-bold text-[var(--status-green-fg)]"
              >
                <Play className="size-[14px]" strokeWidth={2} />
                {t("Reactivate")}
              </button>
            )}
            <button
              onClick={() => sm.end(selectedRoute)}
              className="inline-flex items-center gap-1.5 rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3 py-2 text-[12.5px] font-bold text-[var(--text-body)]"
            >
              <Square className="size-[14px]" strokeWidth={2} />
              {t("End Route")}
            </button>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title={t("Delete scheduled route?")}
        message={t("This will permanently delete {{routeName}}. This action can't be undone.", { routeName: selectedRoute.routeName })}
        confirmLabel={tc("delete")}
        submitting={deleting}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={async () => {
          setDeleting(true)
          const ok = await sm.remove(selectedRoute)
          setDeleting(false)
          setConfirmDeleteOpen(false)
          if (ok) sm.closeDrawer()
        }}
      />
    </div>
  )
}
