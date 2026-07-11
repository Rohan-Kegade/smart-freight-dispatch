import { CalendarOff, CheckCircle2 } from "lucide-react"
import { useTranslation } from "react-i18next"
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
const inputClass = "w-full rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none"

export function AvailabilityDutyTab({ form, setFormField, setShiftPref, onMarkLeave, onMarkAvailable }: AvailabilityDutyTabProps) {
  const { t } = useTranslation("drivers")
  const { t: tc } = useTranslation("common")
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
            onLeaveNow ? "border-[var(--status-amber-bg)] bg-[var(--status-amber-bg)] text-[var(--status-amber-fg)]" : "border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-body)]"
          )}
        >
          <CalendarOff className="size-[15px]" strokeWidth={1.9} />
          {t("Mark On Leave")}
        </button>
        <button
          onClick={onMarkAvailable}
          className={cn(
            "inline-flex items-center gap-[7px] rounded-[10px] border px-3.5 py-2.5 text-[13px] font-bold",
            isIdleNow ? "border-[var(--status-green-bg)] bg-[var(--status-green-bg)] text-[var(--status-green-fg)]" : "border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-body)]"
          )}
        >
          <CheckCircle2 className="size-[15px]" strokeWidth={1.9} />
          {t("Mark Available")}
        </button>
      </div>

      <div className="mb-2.5 flex items-end justify-between gap-2.5">
        <div className="text-xs font-bold tracking-[.05em] text-[var(--text-body)] uppercase">{t("Duty Hours — Last 7 Days")}</div>
        <div className="text-[11px] text-[var(--text-subtle)]">
          {t("Legal limit")} <span className="font-bold text-[var(--status-red-fg)]">{dayLimit}h</span>/{t("day")}
        </div>
      </div>
      <div className="rounded-xl border border-[var(--border-subtle)] px-4 pt-4 pb-2.5">
        <div className="relative flex h-[150px] items-end gap-2.5">
          <div className="absolute right-0 left-0 z-[1] border-t border-dashed border-[var(--status-red-bg)]" style={{ bottom: `${limitPct}%` }} />
          {form.weekHrs.map((v, i) => {
            const isToday = i === form.weekHrs.length - 1
            const c = dutyColor(v, dayLimit)
            return (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-0">
                <span
                  className="mb-1 font-mono text-[10px] font-bold"
                  style={{ color: c === "var(--status-blue-dot)" ? "var(--text-muted)" : c }}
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
            <span key={i} className="flex-1 text-center text-[10.5px] font-semibold text-[var(--text-subtle)]">
              {i === form.weekHrs.length - 1 ? t("Today") : t(dayNames[i % 7])}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3.5 min-[500px]:grid-cols-2">
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Shift Preference")}</label>
          <select
            value={form.shiftPref}
            onChange={(e) => setShiftPref(e.target.value as ShiftPreference)}
            className={cn(inputClass, "appearance-none")}
          >
            {shiftOptions.map((o) => (
              <option key={o.v} value={o.v}>
                {t(o.l)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Duty This Week")}</label>
          <div className={cn(inputClass, "flex items-center justify-between")}>
            <span className="font-mono font-semibold">{form.dutyWeek}h</span>
            <span className="text-[11px] text-[var(--text-subtle)]">{tc("of")} {weekLimit}h</span>
          </div>
        </div>
      </div>

      <div className="mt-[22px] mb-2.5 text-xs font-bold tracking-[.05em] text-[var(--text-body)] uppercase">{t("Upcoming & Recent Leave")}</div>
      {form.leave.length > 0 ? (
        <div className="flex flex-col gap-2">
          {form.leave.map((l, i) => (
            <div key={i} className="flex items-center gap-3 rounded-[11px] border border-[var(--border-subtle)] px-3.5 py-[11px]">
              <div
                className={cn(
                  "flex size-8 flex-shrink-0 items-center justify-center rounded-[9px]",
                  l.current ? "bg-[var(--status-amber-bg)] text-[var(--status-amber-fg)]" : "bg-[var(--border-subtle)] text-[var(--text-muted)]"
                )}
              >
                <CalendarOff className="size-[15px]" strokeWidth={1.9} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold text-[var(--text-body)]">{l.range}</div>
                <div className="text-[11.5px] text-[var(--text-subtle)]">{l.reason}</div>
              </div>
              <span
                className={cn(
                  "rounded-full px-[9px] py-[3px] text-[10.5px] font-bold whitespace-nowrap",
                  l.current ? "bg-[var(--status-amber-bg)] text-[var(--status-amber-fg)]" : "bg-[var(--border-subtle)] text-[var(--text-muted)]"
                )}
              >
                {l.current ? t("Active") : t("Upcoming")}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-[11px] border border-dashed border-[var(--border-subtle)] p-6 text-center text-[12.5px] text-[var(--text-subtle)]">
          {t("No leave records.")}
        </div>
      )}
    </>
  )
}
