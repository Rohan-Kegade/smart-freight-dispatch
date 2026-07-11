import { X } from "lucide-react"
import { useTranslation } from "react-i18next"
import { typeLabels } from "@/lib/vehicle-utils"
import { ago, isDelayed, milestoneLabel, milestoneMeta, MILESTONES } from "@/lib/trip-tracking-utils"
import type { Trip } from "@/types/trip-tracking"

interface TripDrawerProps {
  trip: Trip
  onClose: () => void
  onUpdate: (id: string) => void
  onFlag: (id: string) => void
}

const TIMELINE_DEFS: { key: Trip["milestone"]; title: string }[] = [
  { key: "pickup", title: "Departed pickup" },
  { key: "transit", title: "In-transit" },
  { key: "drop", title: "Arrived at drop" },
  { key: "delivered", title: "Delivered" },
]

export function TripDrawer({ trip, onClose, onUpdate, onFlag }: TripDrawerProps) {
  const { t } = useTranslation("tripTracking")
  const cur = MILESTONES.indexOf(trip.milestone)
  const sm = milestoneMeta[trip.milestone]
  const delayed = isDelayed(trip)

  const timeline = TIMELINE_DEFS.map((m, i) => {
    const reached = i <= cur
    let time = t("Pending")
    let note = ""
    if (reached) {
      if (m.key === "pickup") time = `${trip.origin} · 08:12`
      else if (m.key === "transit") {
        time = t("On highway · 08:40")
        note = delayed ? t("Running behind — {{min}} min delay flagged.", { min: trip.deltaMin }) : ""
      } else if (m.key === "drop") time = t("{{dest}} · est. {{eta}}", { dest: trip.dest, eta: trip.curEta })
      else time = t("Pending")
    }
    return { ...m, reached, isCurrent: i === cur, time, note, isLast: i === TIMELINE_DEFS.length - 1 }
  })

  const facts = [
    { label: "Cargo", value: trip.cargo },
    { label: "Planned ETA", value: trip.plannedEta },
    { label: "Current ETA", value: trip.curEta },
    { label: "Delay", value: trip.deltaMin > 0 ? t("+{{min}} min", { min: trip.deltaMin }) : t("On time") },
  ]

  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[150] bg-[rgba(8,12,20,.4)] duration-150" onClick={onClose} />
      <div className="animate-in slide-in-from-right fixed top-0 right-0 bottom-0 z-[160] flex w-full flex-col bg-[var(--surface-card)] shadow-[-8px_0_30px_rgba(8,12,20,.15)] duration-200 sm:w-[400px]">
        <div className="flex items-start justify-between gap-2.5 border-b border-[var(--border-subtle)] px-[18px] py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[15px] font-semibold">{trip.id}</span>
              <span className="rounded-full px-[9px] py-0.5 text-[11px] font-bold" style={{ color: sm.color, background: sm.bg }}>
                {t(milestoneLabel[trip.milestone])}
              </span>
            </div>
            <div className="mt-0.5 text-[12.5px] text-[var(--text-subtle)]">
              {trip.client} · {trip.origin} → {trip.dest}
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex size-8 flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)]"
          >
            <X className="size-[18px]" strokeWidth={2} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-[18px]">
          <div className="mb-3 text-[11px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Milestone timeline")}</div>
          <div className="mb-5">
            {timeline.map((m) => (
              <div key={m.key} className="flex gap-3">
                <div className="flex flex-shrink-0 flex-col items-center">
                  <span
                    className="mt-0.5 size-[13px] flex-shrink-0 rounded-full"
                    style={{
                      background: m.reached ? (m.isCurrent ? "var(--status-blue-dot)" : "var(--status-green-dot)") : "var(--surface-card)",
                      border: m.reached ? "none" : "2px solid var(--border-default)",
                    }}
                  />
                  {!m.isLast && <span className="mt-0.5 min-h-6 w-0.5 flex-1" style={{ background: cur > MILESTONES.indexOf(m.key) ? "var(--status-green-dot)" : "var(--border-subtle)" }} />}
                </div>
                <div className="pb-4">
                  <div className="text-[13px] font-bold" style={{ color: m.reached ? "var(--text-heading)" : "#b4bdc9" }}>
                    {t(m.title)}
                  </div>
                  <div className="mt-px text-xs text-[var(--text-subtle)]">{m.time}</div>
                  {m.note && <div className="mt-[5px] rounded-[7px] bg-[var(--status-amber-bg)] px-[9px] py-[5px] text-xs leading-[1.4] text-[var(--status-amber-fg)]">{m.note}</div>}
                </div>
              </div>
            ))}
          </div>

          <div className="mb-3 text-[11px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Driver & vehicle")}</div>
          <div className="mb-2 flex items-center gap-[11px]">
            <div className="flex size-[42px] flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#64748b] to-[#475569] text-[15px] font-bold text-white">
              {trip.initials}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold">{trip.driver}</div>
              <div className="text-xs text-[var(--text-subtle)]">
                {trip.phone} · {trip.vehicle} ({typeLabels[trip.type]})
              </div>
            </div>
          </div>

          <div className="my-3.5 grid grid-cols-2 gap-x-3.5 gap-y-[11px]">
            {facts.map((f) => (
              <div key={f.label}>
                <div className="text-[10px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t(f.label)}</div>
                <div className="mt-0.5 text-[13px] font-semibold text-[var(--text-body)]">{f.value}</div>
              </div>
            ))}
          </div>

          <div className="mb-3 text-[11px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Notes log")}</div>
          <div className="flex flex-col gap-[9px]">
            <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--text-body)]">{trip.driver}</span>
                <span className="text-[11px] text-[var(--text-subtle)]">{ago(trip.updateMin, t)}</span>
              </div>
              <div className="mt-[3px] text-[12.5px] leading-[1.5] text-[var(--text-body)]">
                {delayed ? t("Heavy traffic on the bypass, moving slowly. Will update on clearing.") : t("On schedule, no issues to report.")}
              </div>
            </div>
            <div className="rounded-[10px] border border-[var(--status-blue-bg)] bg-[var(--status-blue-bg)] px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--text-body)]">{t("Dispatch (You)")}</span>
                <span className="text-[11px] text-[var(--text-subtle)]">32 min ago</span>
              </div>
              <div className="mt-[3px] text-[12.5px] leading-[1.5] text-[var(--text-body)]">{t("Acknowledged. Keep me posted on the ETA.")}</div>
            </div>
          </div>
        </div>

        <div className="flex gap-2.5 border-t border-[var(--border-subtle)] p-4">
          <button
            onClick={() => onUpdate(trip.id)}
            className="flex-[2] rounded-[10px] border-none bg-[var(--status-blue-dot)] py-[11px] text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
          >
            {t("Update status")}
          </button>
          <button
            onClick={() => onFlag(trip.id)}
            className="flex-1 rounded-[10px] border border-[var(--status-amber-bg)] bg-[var(--status-amber-bg)] py-[11px] text-[13.5px] font-bold text-[var(--status-amber-fg)]"
          >
            {t("Flag issue")}
          </button>
        </div>
      </div>
    </>
  )
}
