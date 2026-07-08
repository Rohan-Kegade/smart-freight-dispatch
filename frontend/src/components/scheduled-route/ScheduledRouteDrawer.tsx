import { Pause, Play, Square, Trash2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { StatusBadge } from "@/components/scheduled-route/StatusBadge"
import { RouteInfoTab } from "@/components/scheduled-route/tabs/RouteInfoTab"
import { RecurrenceAssignmentTab } from "@/components/scheduled-route/tabs/RecurrenceAssignmentTab"
import { RateTab } from "@/components/scheduled-route/tabs/RateTab"
import { ExceptionsTab } from "@/components/scheduled-route/tabs/ExceptionsTab"
import { UpcomingInstancesTab } from "@/components/scheduled-route/tabs/UpcomingInstancesTab"
import { initialVehicles } from "@/lib/mock-data/vehicles"
import { initialDrivers } from "@/lib/mock-data/drivers"
import type { UseScheduledRouteMaster } from "@/hooks/useScheduledRouteMaster"
import type { ScheduledRouteDrawerTab } from "@/types/scheduled-route"

interface ScheduledRouteDrawerProps {
  sm: UseScheduledRouteMaster
}

export function ScheduledRouteDrawer({ sm }: ScheduledRouteDrawerProps) {
  if (!sm.drawerOpen || !sm.selectedRoute) return null

  const { rf, selectedRoute } = sm
  const canDelete = sm.upcomingInstances.every((i) => i.status === "scheduled" || i.status === "cancelled")

  const tabs: { key: ScheduledRouteDrawerTab; label: string }[] = [
    { key: "info", label: "Route Info" },
    { key: "recurrence", label: "Recurrence & Assignment" },
    { key: "rate", label: "Rate" },
    { key: "exceptions", label: "Exceptions" },
    { key: "instances", label: "Upcoming Instances" },
  ]

  const hasErrors = Object.keys(rf.errors).length > 0
  const client = sm.clientById.get(rf.form.clientId)
  const defaultVehicle = rf.form.defaultVehicleId ? sm.vehicleById.get(rf.form.defaultVehicleId) : undefined

  return (
    <>
      <div className="fixed inset-0 z-[120] bg-[rgba(8,12,20,.45)]" onClick={sm.closeDrawer} />
      <div className="animate-in slide-in-from-right fixed top-0 right-0 z-[130] flex h-screen w-screen flex-col bg-white shadow-[-8px_0_40px_rgba(8,12,20,.18)] duration-200 sm:w-[460px] min-[900px]:w-[600px]">
        <div className="flex flex-shrink-0 items-start justify-between gap-3 border-b border-[#e8ebef] px-[22px] py-[18px]">
          <div className="min-w-0">
            <div className="text-[11px] font-bold tracking-[.06em] text-[#98a2b3] uppercase">Scheduled Route</div>
            <div className="mt-[5px] flex items-center gap-2.5">
              <h2 className="m-0 truncate text-lg font-extrabold tracking-tight">{rf.form.routeName}</h2>
              <StatusBadge status={rf.form.status} />
            </div>
          </div>
          <button
            onClick={sm.closeDrawer}
            className="flex size-[34px] flex-shrink-0 items-center justify-center rounded-lg border border-[#e6e9ee] bg-white text-[#475467] hover:bg-[#f4f6f8]"
          >
            <X className="size-[17px]" strokeWidth={2} />
          </button>
        </div>

        <div className="flex flex-shrink-0 gap-0.5 overflow-x-auto border-b border-[#e8ebef] px-4">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => sm.setActiveTab(t.key)}
              className={cn(
                "border-none bg-transparent px-3 py-[13px] text-[13px] font-bold whitespace-nowrap",
                sm.activeTab === t.key ? "text-[#2563eb] shadow-[inset_0_-2px_0_#2563eb]" : "text-[#8b96a5]"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-[22px] py-5">
          {sm.activeTab === "info" && <RouteInfoTab form={rf.form} errors={rf.errors} setFormField={rf.setFormField} toggleCategory={rf.toggleCategory} clients={sm.clients} />}
          {sm.activeTab === "recurrence" && (
            <RecurrenceAssignmentTab
              form={rf.form}
              errors={rf.errors}
              setFormField={rf.setFormField}
              toggleDayOfWeek={rf.toggleDayOfWeek}
              vehicles={initialVehicles}
              drivers={initialDrivers}
              conflictWarnings={sm.conflictWarnings}
            />
          )}
          {sm.activeTab === "rate" && <RateTab form={rf.form} setFormField={rf.setFormField} client={client} defaultVehicle={defaultVehicle} onToast={sm.showToast} />}
          {sm.activeTab === "exceptions" && (
            <ExceptionsTab
              route={selectedRoute}
              vehicles={initialVehicles}
              drivers={initialDrivers}
              onAdd={(exc) => sm.addRouteException(selectedRoute.id, exc)}
              onRemove={(excId) => sm.removeRouteException(selectedRoute.id, excId)}
            />
          )}
          {sm.activeTab === "instances" && <UpcomingInstancesTab instances={sm.upcomingInstances} vehicleById={sm.vehicleById} driverById={sm.driverById} />}
        </div>

        <div className="flex flex-shrink-0 flex-col gap-2.5 border-t border-[#e8ebef] bg-white px-[22px] py-3.5">
          <div className="flex items-center justify-between gap-3">
            {hasErrors ? (
              <span className="text-xs font-semibold text-[#c0261c]">{Object.keys(rf.errors).length} field(s) need attention</span>
            ) : (
              <span className="text-xs text-[#98a2b3]">Changes apply on save</span>
            )}
            <div className="flex flex-shrink-0 gap-[9px]">
              <button onClick={sm.closeDrawer} className="rounded-[10px] border border-[#d5dae1] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#475467] hover:bg-[#f4f6f8]">
                Cancel
              </button>
              <button
                onClick={sm.saveDrawer}
                className="rounded-[10px] border-none bg-[#2563eb] px-[18px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
              >
                Save Changes
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-[9px] border-t border-[#f0f2f5] pt-2.5">
            {selectedRoute.status === "active" && (
              <button
                onClick={() => sm.pause(selectedRoute)}
                className="inline-flex items-center gap-1.5 rounded-[9px] border border-[#f2d9b8] bg-[#fef7ec] px-3 py-2 text-[12.5px] font-bold text-[#b45309]"
              >
                <Pause className="size-[14px]" strokeWidth={2} />
                Pause Route
              </button>
            )}
            {selectedRoute.status === "paused" && (
              <button
                onClick={() => sm.reactivate(selectedRoute)}
                className="inline-flex items-center gap-1.5 rounded-[9px] border border-[#b7e4c6] bg-[#eefaf1] px-3 py-2 text-[12.5px] font-bold text-[#15803d]"
              >
                <Play className="size-[14px]" strokeWidth={2} />
                Reactivate
              </button>
            )}
            {selectedRoute.status !== "ended" && (
              <button
                onClick={() => sm.end(selectedRoute)}
                className="inline-flex items-center gap-1.5 rounded-[9px] border border-[#d5dae1] bg-white px-3 py-2 text-[12.5px] font-bold text-[#475467]"
              >
                <Square className="size-[14px]" strokeWidth={2} />
                End Route
              </button>
            )}
            <button
              onClick={() => {
                sm.remove(selectedRoute)
                sm.closeDrawer()
              }}
              disabled={!canDelete}
              title={canDelete ? "Delete route" : "Can't delete — this route already has in-transit or completed trips"}
              className="ml-auto inline-flex items-center gap-1.5 rounded-[9px] border border-[#f3cfcf] bg-white px-3 py-2 text-[12.5px] font-bold text-[#c0261c] disabled:pointer-events-none disabled:opacity-30"
            >
              <Trash2 className="size-[14px]" strokeWidth={2} />
              Delete
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
