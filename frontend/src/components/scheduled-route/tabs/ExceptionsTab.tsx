import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { exceptionTypeLabels } from "@/lib/scheduled-route-utils"
import type { ExceptionType, RouteException, ScheduledRoute } from "@/types/scheduled-route"
import type { Vehicle } from "@/types/vehicle"
import type { Driver } from "@/types/driver"

interface ExceptionsTabProps {
  route: ScheduledRoute
  vehicles: Vehicle[]
  drivers: Driver[]
  onAdd: (exception: Omit<RouteException, "id">) => void
  onRemove: (exceptionId: string) => void
}

const inputClass = "w-full rounded-[9px] border border-[#d5dae1] bg-white px-[11px] py-2.5 text-[13px] text-[#14171c] outline-none"

function blankDraft() {
  return { date: "", type: "skip" as ExceptionType, substituteVehicleId: "", substituteDriverId: "", newDepartureTime: "", reason: "" }
}

export function ExceptionsTab({ route, vehicles, drivers, onAdd, onRemove }: ExceptionsTabProps) {
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState(blankDraft())

  const sorted = [...route.exceptions].sort((a, b) => a.date.localeCompare(b.date))

  const submit = () => {
    if (!draft.date || !draft.reason.trim()) return
    onAdd({
      date: draft.date,
      type: draft.type,
      reason: draft.reason.trim(),
      substituteVehicleId: draft.type === "substitute-vehicle" ? draft.substituteVehicleId : undefined,
      substituteDriverId: draft.type === "substitute-driver" ? draft.substituteDriverId : undefined,
      newDepartureTime: draft.type === "reschedule" ? draft.newDepartureTime : undefined,
    })
    setDraft(blankDraft())
    setAdding(false)
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center justify-between">
        <div className="text-xs font-bold tracking-[.05em] text-[#475467] uppercase">Exceptions ({sorted.length})</div>
        {!adding && (
          <button onClick={() => setAdding(true)} className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#2563eb]">
            <Plus className="size-3.5" strokeWidth={2.4} />
            Add Exception
          </button>
        )}
      </div>

      {adding && (
        <div className="rounded-[11px] border border-[#e8ebef] p-3.5">
          <div className="grid grid-cols-1 gap-2.5 min-[500px]:grid-cols-2">
            <div>
              <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Date</label>
              <input type="date" value={draft.date} onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Type</label>
              <select value={draft.type} onChange={(e) => setDraft((d) => ({ ...d, type: e.target.value as ExceptionType }))} className={cn(inputClass, "appearance-none")}>
                {(Object.keys(exceptionTypeLabels) as ExceptionType[]).map((t) => (
                  <option key={t} value={t}>
                    {exceptionTypeLabels[t]}
                  </option>
                ))}
              </select>
            </div>

            {draft.type === "substitute-vehicle" && (
              <div className="col-span-full">
                <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Substitute Vehicle</label>
                <select
                  value={draft.substituteVehicleId}
                  onChange={(e) => setDraft((d) => ({ ...d, substituteVehicleId: e.target.value }))}
                  className={cn(inputClass, "appearance-none")}
                >
                  <option value="">Select vehicle…</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.regNo}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {draft.type === "substitute-driver" && (
              <div className="col-span-full">
                <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Substitute Driver</label>
                <select
                  value={draft.substituteDriverId}
                  onChange={(e) => setDraft((d) => ({ ...d, substituteDriverId: e.target.value }))}
                  className={cn(inputClass, "appearance-none")}
                >
                  <option value="">Select driver…</option>
                  {drivers.map((dr) => (
                    <option key={dr.id} value={dr.id}>
                      {dr.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {draft.type === "reschedule" && (
              <div className="col-span-full">
                <label className="mb-[5px] block text-xs font-semibold text-[#475467]">New Departure Time</label>
                <input
                  type="time"
                  value={draft.newDepartureTime}
                  onChange={(e) => setDraft((d) => ({ ...d, newDepartureTime: e.target.value }))}
                  className={inputClass}
                />
              </div>
            )}

            <div className="col-span-full">
              <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Reason</label>
              <input
                value={draft.reason}
                onChange={(e) => setDraft((d) => ({ ...d, reason: e.target.value }))}
                placeholder="e.g. Public holiday, vehicle in for service…"
                className={inputClass}
              />
            </div>
          </div>

          <div className="mt-3 flex gap-2">
            <button
              onClick={() => {
                setAdding(false)
                setDraft(blankDraft())
              }}
              className="flex-1 rounded-[9px] border border-[#d5dae1] bg-white py-2 text-[12.5px] font-bold text-[#475467]"
            >
              Cancel
            </button>
            <button onClick={submit} className="flex-[2] rounded-[9px] border-none bg-[#2563eb] py-2 text-[12.5px] font-bold text-white hover:brightness-110">
              Save Exception
            </button>
          </div>
        </div>
      )}

      {sorted.length === 0 ? (
        <div className="rounded-[11px] border border-dashed border-[#e0e4e9] p-6 text-center text-[12.5px] text-[#98a2b3]">
          No exceptions on this route — every occurrence follows the standard recurrence rule.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {sorted.map((e) => (
            <div key={e.id} className="flex items-start justify-between gap-3 rounded-[10px] border border-[#e8ebef] px-3.5 py-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[12.5px] font-bold text-[#14171c]">{e.date}</span>
                  <span className="rounded-full bg-[#eef1f4] px-2 py-px text-[10.5px] font-bold text-[#475467]">{exceptionTypeLabels[e.type]}</span>
                </div>
                <div className="mt-1 text-[12.5px] text-[#667085]">{e.reason}</div>
                {e.newDepartureTime && <div className="mt-0.5 text-[11.5px] text-[#98a2b3]">New time: {e.newDepartureTime}</div>}
              </div>
              <button onClick={() => onRemove(e.id)} className="flex size-7 flex-shrink-0 items-center justify-center rounded-lg text-[#98a2b3] hover:bg-[#fbe9e9] hover:text-[#c0261c]">
                <Trash2 className="size-[15px]" strokeWidth={1.9} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
