import { ArrowRight, Check, Flag, MapPin, Phone } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { ago, etaDeltaColor, etaDeltaText, isDelayed, MILESTONES, milestoneShortLabel, updateFreshness } from "@/lib/trip-tracking-utils"
import type { Trip } from "@/types/trip-tracking"

interface TripsTableProps {
  trips: Trip[]
  onRowClick: (id: string) => void
  onUpdate: (id: string) => void
  onCall: (trip: Trip) => void
  onMap: (trip: Trip) => void
  onFlag: (id: string) => void
}

const th = "px-3.5 py-[11px] text-left text-[10.5px] font-bold tracking-[.05em] whitespace-nowrap text-[var(--text-subtle)] uppercase"
const td = "px-3.5 py-[13px] align-middle"

const STEPS = ["pickup", "transit", "drop"] as const

function Stepper({ trip }: { trip: Trip }) {
  const { t: tr } = useTranslation("tripTracking")
  const cur = MILESTONES.indexOf(trip.milestone)
  return (
    <div className="flex w-full min-w-[220px] items-start">
      {STEPS.map((k, i) => {
        const reached = i <= cur
        const isCurrent = i === cur
        return (
          <div key={k} className={cn("flex items-start", i < STEPS.length - 1 && "flex-1")}>
            <div className="flex flex-shrink-0 flex-col items-center gap-[5px]">
              <span
                className={cn("flex size-[18px] items-center justify-center rounded-full", reached ? "" : "border-2 border-[var(--border-default)] bg-[var(--surface-card)]")}
                style={reached ? { background: isCurrent ? "var(--status-blue-dot)" : "var(--status-green-dot)", boxShadow: isCurrent ? "0 0 0 4px rgba(37,99,235,.18)" : "none" } : undefined}
              >
                {reached && <Check className="size-3 text-white" strokeWidth={4} />}
              </span>
              <span className="text-[10px] font-bold whitespace-nowrap" style={{ color: isCurrent ? "var(--status-blue-dot)" : reached ? "var(--status-green-fg)" : "#b4bdc9" }}>
                {tr(milestoneShortLabel[k])}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <span className="mt-[8px] h-[3px] flex-1 -mx-1 rounded-full" style={{ background: i < cur ? "var(--status-green-dot)" : "var(--border-subtle)" }} />
            )}
          </div>
        )
      })}
    </div>
  )
}

export function TripsTable({ trips, onRowClick, onUpdate, onCall, onMap, onFlag }: TripsTableProps) {
  const { t: tr } = useTranslation("tripTracking")
  const { t: tc } = useTranslation("common")
  return (
    <div className="overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[0_1px_2px_rgba(16,24,40,.04)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-page)]">
              <th className={th}>{tr("Trip / Client")}</th>
              <th className={th}>{tr("Vehicle / Driver")}</th>
              <th className={cn(th, "max-w-[180px]")}>{tr("Route")}</th>
              <th className={cn(th, "min-w-[210px] max-w-[240px]")}>{tr("Progress")}</th>
              <th className={th}>{tr("ETA")}</th>
              <th className={th}>{tr("Last update")}</th>
              <th className={cn(th, "text-right")}>{tc("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {trips.map((t) => {
              const delayed = isDelayed(t)
              const freshness = updateFreshness(t.updateMin)
              return (
                <tr
                  key={t.id}
                  onClick={() => onRowClick(t.id)}
                  className="cursor-pointer border-b border-[var(--border-subtle)] hover:bg-[var(--surface-page)]"
                  style={{ boxShadow: delayed ? "inset 3px 0 0 #dc2626" : "none" }}
                >
                  <td className={td}>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-mono text-[12.5px] font-semibold text-[var(--text-heading)]">{t.id}</span>
                      <span className="text-xs font-semibold whitespace-nowrap text-[var(--text-muted)]">{t.client}</span>
                    </div>
                  </td>
                  <td className={td}>
                    <div className="flex items-center gap-[9px]">
                      <div className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#64748b] to-[#475569] text-[11px] font-bold text-white">
                        {t.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="font-mono text-xs font-semibold whitespace-nowrap text-[var(--text-heading)]">{t.vehicle}</div>
                        <div className="text-[11px] whitespace-nowrap text-[var(--text-subtle)]">{t.driver}</div>
                      </div>
                    </div>
                  </td>
                  <td className={cn(td, "max-w-[180px]")}>
                    <span
                      className="line-clamp-2 max-w-[170px] text-[12.5px] leading-[1.35] font-semibold text-[var(--text-body)]"
                      title={`${t.origin} → ${t.dest}`}
                    >
                      {t.origin}
                      <ArrowRight className="mx-1 inline-block size-3 -translate-y-px text-[var(--status-grey-light-dot)]" strokeWidth={2.4} />
                      {t.dest}
                    </span>
                  </td>
                  <td className={td}>
                    <Stepper trip={t} />
                  </td>
                  <td className={cn(td, "min-w-[76px]")}>
                    <div className="flex flex-col gap-px">
                      <span className="text-[12.5px] font-bold whitespace-nowrap text-[var(--text-heading)]">{t.curEta}</span>
                      <span className="text-[11px] font-bold whitespace-nowrap" style={{ color: etaDeltaColor(t) }}>
                        {etaDeltaText(t, tr)}
                      </span>
                    </div>
                  </td>
                  <td className={td}>
                    <span
                      className={cn(
                        "text-[11.5px] whitespace-nowrap",
                        freshness === "veryStale" && "inline-block rounded-full bg-[var(--status-red-bg)] px-[9px] py-[3px] font-bold text-[var(--status-red-fg)]",
                        freshness === "stale" && "inline-block rounded-full bg-[var(--status-amber-bg)] px-[9px] py-[3px] font-bold text-[var(--status-amber-fg)]",
                        freshness === "fresh" && "text-[var(--text-subtle)]"
                      )}
                    >
                      {ago(t.updateMin, tr)}
                    </span>
                  </td>
                  <td className={cn(td, "text-right")} onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-[5px]">
                      <button
                        onClick={() => onUpdate(t.id)}
                        className="rounded-lg border border-[var(--status-blue-dot)] bg-[var(--status-blue-bg)] px-[11px] py-1.5 text-xs font-bold whitespace-nowrap text-[var(--status-blue-fg)]"
                      >
                        {tr("Update")}
                      </button>
                      <button
                        onClick={() => onCall(t)}
                        title={tr("Call driver")}
                        className="flex size-7 flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-muted)] hover:bg-[var(--surface-page)]"
                      >
                        <Phone className="size-3.5" strokeWidth={1.9} />
                      </button>
                      <button
                        onClick={() => onMap(t)}
                        title={tr("View on map")}
                        className="flex size-7 flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-muted)] hover:bg-[var(--surface-page)]"
                      >
                        <MapPin className="size-3.5" strokeWidth={1.9} />
                      </button>
                      <button
                        onClick={() => onFlag(t.id)}
                        title={tr("Flag issue")}
                        className="flex size-7 flex-shrink-0 items-center justify-center rounded-lg border border-[var(--status-amber-bg)] bg-[var(--status-amber-bg)] text-[var(--status-amber-fg)] hover:bg-[var(--status-amber-bg)]"
                      >
                        <Flag className="size-3.5" strokeWidth={2} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {trips.length === 0 && (
        <div className="px-6 py-12 text-center">
          <div className="text-[15px] font-extrabold">{tr("No active trips match")}</div>
          <div className="mt-[5px] text-[13px] text-[var(--text-subtle)]">{tr("Adjust the filters above to see more.")}</div>
        </div>
      )}
    </div>
  )
}
