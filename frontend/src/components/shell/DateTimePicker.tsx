import { useEffect, useRef, useState } from "react"
import { Calendar, ChevronLeft, ChevronRight, Clock } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"

interface DateTimePickerProps {
  value: string
  onChange: (value: string) => void
  className?: string
  placeholder?: string
}

const DOW = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]

function pad2(n: number): string {
  return String(n).padStart(2, "0")
}

function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

function splitValue(value: string): { date: string; time: string } {
  if (!value) return { date: "", time: "" }
  const [date, time] = value.split("T")
  return { date: date ?? "", time: time ?? "" }
}

function monthLabel(d: Date): string {
  return d.toLocaleDateString("en-GB", { month: "long", year: "numeric" })
}

function formatDisplay(value: string): string {
  if (!value) return ""
  const d = new Date(value)
  if (isNaN(d.getTime())) return ""
  return d.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })
}

/** Calendar-grid date + time picker with an explicit Set action — selecting a day or adjusting
 *  the time doesn't commit the field until Set is pressed, so a stray click never silently
 *  changes a saved date. Emits the same "YYYY-MM-DDTHH:mm" shape a native datetime-local input
 *  would, so callers don't need to know this isn't one. */
export function DateTimePicker({ value, onChange, className, placeholder }: DateTimePickerProps) {
  const { t } = useTranslation("common")
  const [open, setOpen] = useState(false)
  const [viewMonth, setViewMonth] = useState(() => {
    const { date } = splitValue(value)
    return date ? new Date(`${date}T00:00:00`) : new Date()
  })
  const [pendingDate, setPendingDate] = useState("")
  const [pendingTime, setPendingTime] = useState("")
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onDocClick)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDocClick)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const openPicker = () => {
    const { date, time } = splitValue(value)
    const today = new Date()
    setPendingDate(date || toDateStr(today))
    setPendingTime(time || "09:00")
    setViewMonth(date ? new Date(`${date}T00:00:00`) : today)
    setOpen(true)
  }

  const changeMonth = (delta: number) => {
    setViewMonth((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1))
  }

  const monthStart = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1)
  const startOffset = (monthStart.getDay() + 6) % 7 // Monday-first
  const daysInMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0).getDate()
  const cells: (Date | null)[] = [...Array(startOffset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => new Date(viewMonth.getFullYear(), viewMonth.getMonth(), i + 1))]
  while (cells.length % 7 !== 0) cells.push(null)

  const todayStr = toDateStr(new Date())

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openPicker())}
        className={cn(
          "flex w-full items-center gap-2 rounded-[10px] border px-3 py-2.5 text-left text-[13.5px] outline-none",
          value ? "text-[var(--text-heading)]" : "text-[var(--text-subtle)]",
          className
        )}
      >
        <Calendar className="size-[15px] flex-shrink-0 text-[var(--text-subtle)]" strokeWidth={1.9} />
        <span className="min-w-0 flex-1 truncate">{formatDisplay(value) || placeholder || t("selectDateTime")}</span>
      </button>

      {open && (
        <div className="absolute top-[calc(100%+6px)] left-0 z-[120] w-[300px] rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5 shadow-[0_16px_40px_rgba(16,24,40,.16)]">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              className="flex size-7 items-center justify-center rounded-lg border-none bg-transparent text-[var(--text-subtle)] hover:bg-[var(--surface-page)] hover:text-[var(--text-body)]"
            >
              <ChevronLeft className="size-4" strokeWidth={2.2} />
            </button>
            <span className="text-[13px] font-bold text-[var(--text-heading)]">{monthLabel(viewMonth)}</span>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              className="flex size-7 items-center justify-center rounded-lg border-none bg-transparent text-[var(--text-subtle)] hover:bg-[var(--surface-page)] hover:text-[var(--text-body)]"
            >
              <ChevronRight className="size-4" strokeWidth={2.2} />
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 gap-y-1">
            {DOW.map((d) => (
              <span key={d} className="text-center text-[10.5px] font-bold tracking-[.03em] text-[var(--text-subtle)] uppercase">
                {d}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-1">
            {cells.map((d, i) => {
              if (!d) return <span key={i} />
              const dStr = toDateStr(d)
              const selected = dStr === pendingDate
              const isToday = dStr === todayStr
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPendingDate(dStr)}
                  className={cn(
                    "mx-auto flex size-8 items-center justify-center rounded-full text-[12.5px] font-semibold",
                    selected
                      ? "bg-[var(--status-blue-dot)] text-white"
                      : isToday
                        ? "text-[var(--status-blue-dot)] hover:bg-[var(--surface-page)]"
                        : "text-[var(--text-body)] hover:bg-[var(--surface-page)]"
                  )}
                >
                  {d.getDate()}
                </button>
              )
            })}
          </div>

          <div className="mt-3.5 flex items-center gap-2 border-t border-[var(--border-subtle)] pt-3.5">
            <Clock className="size-[15px] flex-shrink-0 text-[var(--text-subtle)]" strokeWidth={1.9} />
            <input
              type="time"
              value={pendingTime}
              onChange={(e) => setPendingTime(e.target.value)}
              className="flex-1 rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 py-2 text-[13px] text-[var(--text-heading)] outline-none"
            />
            <button
              type="button"
              onClick={() => {
                const today = new Date()
                setPendingDate(toDateStr(today))
                setViewMonth(today)
              }}
              className="rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 py-2 text-[12px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
            >
              {t("today")}
            </button>
          </div>

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3.5 py-2 text-[12.5px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
            >
              {t("close")}
            </button>
            <button
              type="button"
              disabled={!pendingDate || !pendingTime}
              onClick={() => {
                onChange(`${pendingDate}T${pendingTime}`)
                setOpen(false)
              }}
              className="rounded-[9px] border-none bg-[var(--status-blue-dot)] px-4 py-2 text-[12.5px] font-bold text-white hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {t("set")}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
