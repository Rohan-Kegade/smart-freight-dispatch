import { CalendarOff, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { shiftOptions } from "@/lib/mock-data/drivers"
import { dutyColor, dutyDayLimit, dutyWeekLimit } from "@/lib/driver-utils"
import type { DriverForm, ShiftPreference } from "@/types/driver"

interface AvailabilityDutyTabProps {
  form: DriverForm
  setFormField: <K extends keyof DriverForm>(key: K, value: DriverForm[K]) => void
  setShiftPref: (value: ShiftPreference) => void
  onMarkLeave: () => void
  onMarkAvailable: () => void
}

const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const inputClass = "w-full rounded-[9px] border border-[#d5dae1] bg-white px-[11px] py-2.5 text-[13.5px] text-[#14171c] outline-none"

export function AvailabilityDutyTab({ form, setFormField, setShiftPref, onMarkLeave, onMarkAvailable }: AvailabilityDutyTabProps) {
  const onLeaveNow = form.status === "onleave"
  const isIdleNow = form.status === "idle"
  const dayLimit = dutyDayLimit()
  const weekLimit = dutyWeekLimit()
  const barMax = Math.max(dayLimit, 12)
  const limitPct = (dayLimit / barMax) * 100

  return (
    <>
      <div className="mb-5 flex flex-wrap gap-2.5">
        <button
          onClick={onMarkLeave}
          className={cn(
            "inline-flex items-center gap-[7px] rounded-[10px] border px-3.5 py-2.5 text-[13px] font-bold",
            onLeaveNow ? "border-[#f0d9ab] bg-[#fdf4e3] text-[#8a5a08]" : "border-[#d5dae1] bg-white text-[#475467]"
          )}
        >
          <CalendarOff className="size-[15px]" strokeWidth={1.9} />
          Mark On Leave
        </button>
        <button
          onClick={onMarkAvailable}
          className={cn(
            "inline-flex items-center gap-[7px] rounded-[10px] border px-3.5 py-2.5 text-[13px] font-bold",
            isIdleNow ? "border-[#bbe3c8] bg-[#e7f6ec] text-[#15803d]" : "border-[#d5dae1] bg-white text-[#475467]"
          )}
        >
          <CheckCircle2 className="size-[15px]" strokeWidth={1.9} />
          Mark Available
        </button>
      </div>

      <div className="mb-2.5 flex items-end justify-between gap-2.5">
        <div className="text-xs font-bold tracking-[.05em] text-[#475467] uppercase">Duty Hours — Last 7 Days</div>
        <div className="text-[11px] text-[#98a2b3]">
          Legal limit <span className="font-bold text-[#c0261c]">{dayLimit}h</span>/day
        </div>
      </div>
      <div className="rounded-xl border border-[#e8ebef] px-4 pt-4 pb-2.5">
        <div className="relative flex h-[150px] items-end gap-2.5">
          <div className="absolute right-0 left-0 z-[1] border-t border-dashed border-[#f0b4ae]" style={{ bottom: `${limitPct}%` }} />
          {form.weekHrs.map((v, i) => {
            const isToday = i === form.weekHrs.length - 1
            const c = dutyColor(v, dayLimit)
            return (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-0">
                <span
                  className="mb-1 font-mono text-[10px] font-bold"
                  style={{ color: c === "#2563eb" ? "#667085" : c }}
                >
                  {v > 0 ? `${v}h` : ""}
                </span>
                <div
                  className="w-full max-w-[30px] rounded-t-[5px] rounded-b-[3px]"
                  style={{ height: `${Math.max(2, (v / barMax) * 118)}px`, background: c, opacity: v > 0 ? 1 : 0.3 }}
                />
              </div>
            )
          })}
        </div>
        <div className="mt-2 flex gap-2.5">
          {form.weekHrs.map((_, i) => (
            <span key={i} className="flex-1 text-center text-[10.5px] font-semibold text-[#98a2b3]">
              {i === form.weekHrs.length - 1 ? "Today" : dayNames[i % 7]}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3.5 min-[500px]:grid-cols-2">
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Shift Preference</label>
          <select
            value={form.shiftPref}
            onChange={(e) => setShiftPref(e.target.value as ShiftPreference)}
            className={cn(inputClass, "appearance-none")}
          >
            {shiftOptions.map((o) => (
              <option key={o.v} value={o.v}>
                {o.l}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Duty This Week</label>
          <div className={cn(inputClass, "flex items-center justify-between")}>
            <span className="font-mono font-semibold">{form.dutyWeek}h</span>
            <span className="text-[11px] text-[#98a2b3]">of {weekLimit}h</span>
          </div>
        </div>
      </div>

      <div className="mt-[22px] mb-2.5 text-xs font-bold tracking-[.05em] text-[#475467] uppercase">Upcoming & Recent Leave</div>
      {form.leave.length > 0 ? (
        <div className="flex flex-col gap-2">
          {form.leave.map((l, i) => (
            <div key={i} className="flex items-center gap-3 rounded-[11px] border border-[#e8ebef] px-3.5 py-[11px]">
              <div
                className={cn(
                  "flex size-8 flex-shrink-0 items-center justify-center rounded-[9px]",
                  l.current ? "bg-[#fdf4e3] text-[#8a5a08]" : "bg-[#eef1f4] text-[#667085]"
                )}
              >
                <CalendarOff className="size-[15px]" strokeWidth={1.9} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold text-[#344054]">{l.range}</div>
                <div className="text-[11.5px] text-[#98a2b3]">{l.reason}</div>
              </div>
              <span
                className={cn(
                  "rounded-full px-[9px] py-[3px] text-[10.5px] font-bold whitespace-nowrap",
                  l.current ? "bg-[#fdf4e3] text-[#8a5a08]" : "bg-[#eef1f4] text-[#667085]"
                )}
              >
                {l.current ? "Active" : "Upcoming"}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-[11px] border border-dashed border-[#e0e4e9] p-6 text-center text-[12.5px] text-[#98a2b3]">
          No leave records.
        </div>
      )}
    </>
  )
}
