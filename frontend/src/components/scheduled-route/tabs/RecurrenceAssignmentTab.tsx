import { TriangleAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import { ToggleSwitch } from "@/components/vehicle-master/ToggleSwitch"
import { dayOfWeekOptions } from "@/lib/scheduled-route-utils"
import type { ScheduledRouteFormErrors } from "@/lib/scheduled-route-utils"
import type { DayOfWeek, ScheduledRouteForm } from "@/types/scheduled-route"
import type { Vehicle, VehicleType } from "@/types/vehicle"
import type { Driver } from "@/types/driver"

interface RecurrenceAssignmentTabProps {
  form: ScheduledRouteForm
  errors: ScheduledRouteFormErrors
  setFormField: <K extends keyof ScheduledRouteForm>(key: K, value: ScheduledRouteForm[K]) => void
  toggleDayOfWeek: (day: DayOfWeek) => void
  vehicles: Vehicle[]
  drivers: Driver[]
  conflictWarnings: string[]
}

const inputClass = "w-full rounded-[9px] border border-[#d5dae1] bg-white px-[11px] py-2.5 text-[13.5px] text-[#14171c] outline-none"
const vehicleTypeLabels: Record<VehicleType, string> = { mini: "Mini Truck", flatbed: "Flatbed", reefer: "Refrigerated", container: "Container", van: "Van" }

export function RecurrenceAssignmentTab({ form, errors, setFormField, toggleDayOfWeek, vehicles, drivers, conflictWarnings }: RecurrenceAssignmentTabProps) {
  return (
    <div className="flex flex-col gap-[22px]">
      <div>
        <div className="mb-2.5 text-xs font-bold tracking-[.05em] text-[#475467] uppercase">Recurrence Pattern</div>
        <div className="mb-3.5 flex gap-2">
          {(["daily", "weekly", "custom-days"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setFormField("pattern", p)}
              className={cn(
                "flex-1 rounded-[10px] border-[1.5px] px-3 py-2.5 text-[12.5px] font-bold capitalize",
                form.pattern === p ? "border-[#2563eb] bg-[#e6effd] text-[#1d4ed8]" : "border-[#e3e7ec] bg-white text-[#667085]"
              )}
            >
              {p === "custom-days" ? "Custom Days" : p}
            </button>
          ))}
        </div>

        {form.pattern !== "daily" && (
          <>
            <div className="mb-1.5 flex flex-wrap gap-[7px]">
              {dayOfWeekOptions.map((d) => {
                const active = form.daysOfWeek.includes(d)
                return (
                  <button
                    key={d}
                    onClick={() => toggleDayOfWeek(d)}
                    className={cn(
                      "size-9 rounded-full border-[1.5px] text-xs font-bold",
                      active ? "border-[#2563eb] bg-[#e6effd] text-[#1d4ed8]" : "border-[#d5dae1] bg-white text-[#475467]"
                    )}
                  >
                    {d[0]}
                  </button>
                )
              })}
            </div>
            {errors.daysOfWeek && <div className="text-[11px] font-semibold text-[#c0261c]">{errors.daysOfWeek}</div>}
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3.5 min-[500px]:grid-cols-2">
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Start Date *</label>
          <input type="date" value={form.startDate} onChange={(e) => setFormField("startDate", e.target.value)} className={inputClass} />
          {errors.startDate && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.startDate}</div>}
        </div>
        <div>
          <div className="mb-[5px] flex items-center justify-between">
            <label className="text-xs font-semibold text-[#475467]">End Date</label>
            <div className="flex items-center gap-1.5">
              <span className="text-[10.5px] text-[#98a2b3]">Ongoing</span>
              <ToggleSwitch on={form.hasEndDate} onToggle={() => setFormField("hasEndDate", !form.hasEndDate)} />
            </div>
          </div>
          <input
            type="date"
            value={form.endDate}
            onChange={(e) => setFormField("endDate", e.target.value)}
            disabled={!form.hasEndDate}
            className={cn(inputClass, !form.hasEndDate && "cursor-not-allowed opacity-50")}
          />
          {errors.endDate && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.endDate}</div>}
        </div>
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Departure Time *</label>
          <input type="time" value={form.departureTime} onChange={(e) => setFormField("departureTime", e.target.value)} className={inputClass} />
          {errors.departureTime && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.departureTime}</div>}
        </div>
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Estimated Duration (minutes) *</label>
          <input
            type="number"
            value={form.estimatedDurationMinutes}
            onChange={(e) => setFormField("estimatedDurationMinutes", e.target.value)}
            placeholder="120"
            className={inputClass}
          />
          {errors.estimatedDurationMinutes && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.estimatedDurationMinutes}</div>}
        </div>
      </div>

      <div>
        <div className="mb-2.5 text-xs font-bold tracking-[.05em] text-[#475467] uppercase">Default Assignment</div>
        <div className="grid grid-cols-1 gap-3.5 min-[500px]:grid-cols-2">
          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Default Vehicle</label>
            <select value={form.defaultVehicleId} onChange={(e) => setFormField("defaultVehicleId", e.target.value)} className={cn(inputClass, "appearance-none")}>
              <option value="">Unassigned</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.regNo} · {vehicleTypeLabels[v.type]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Default Driver</label>
            <select value={form.defaultDriverId} onChange={(e) => setFormField("defaultDriverId", e.target.value)} className={cn(inputClass, "appearance-none")}>
              <option value="">Unassigned</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-full">
            <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Fallback Vehicle Type</label>
            <select
              value={form.fallbackVehicleType}
              onChange={(e) => setFormField("fallbackVehicleType", e.target.value as ScheduledRouteForm["fallbackVehicleType"])}
              className={cn(inputClass, "appearance-none")}
            >
              <option value="">No fallback set</option>
              {(Object.keys(vehicleTypeLabels) as VehicleType[]).map((t) => (
                <option key={t} value={t}>
                  {vehicleTypeLabels[t]}
                </option>
              ))}
            </select>
            <div className="mt-1 text-[11.5px] text-[#98a2b3]">Used to suggest a substitute if the default vehicle is unavailable on a given occurrence.</div>
          </div>
        </div>

        {conflictWarnings.length > 0 && (
          <div className="mt-3.5 flex flex-col gap-1.5 rounded-[10px] border border-[#f2d9b8] bg-[#fef7ec] px-3.5 py-3">
            {conflictWarnings.map((w, i) => (
              <div key={i} className="flex items-start gap-2 text-[12.5px] font-semibold text-[#b45309]">
                <TriangleAlert className="mt-px size-[15px] flex-shrink-0" strokeWidth={2} />
                {w}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
