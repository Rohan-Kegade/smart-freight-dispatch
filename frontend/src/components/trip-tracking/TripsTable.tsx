import { ArrowRight, Check, Flag, MapPin, Phone } from "lucide-react"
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

const th = "px-3.5 py-[11px] text-left text-[10.5px] font-bold tracking-[.05em] whitespace-nowrap text-[#8b96a5] uppercase"
const td = "px-3.5 py-[13px] align-middle"

const STEPS = ["pickup", "transit", "drop"] as const

function Stepper({ trip }: { trip: Trip }) {
  const cur = MILESTONES.indexOf(trip.milestone)
  return (
    <div className="flex min-w-[210px] items-start">
      {STEPS.map((k, i) => {
        const reached = i <= cur
        const isCurrent = i === cur
        return (
          <div key={k} className="flex items-start">
            <div className="flex flex-shrink-0 flex-col items-center gap-[3px]">
              <span
                className={cn("flex size-4 items-center justify-center rounded-full", reached ? "" : "border-2 border-[#d5dae1] bg-white")}
                style={reached ? { background: isCurrent ? "#2563eb" : "#16a34a", boxShadow: isCurrent ? "0 0 0 3px rgba(37,99,235,.18)" : "none" } : undefined}
              >
                {reached && <Check className="size-2.5 text-white" strokeWidth={4} />}
              </span>
              <span className="text-[9.5px] font-bold whitespace-nowrap" style={{ color: isCurrent ? "#2563eb" : reached ? "#15803d" : "#b4bdc9" }}>
                {milestoneShortLabel[k]}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <span className="mt-[7px] h-0.5 min-w-[22px] flex-1 -mx-0.5 rounded" style={{ background: i < cur ? "#16a34a" : "#e3e7ec" }} />
            )}
          </div>
        )
      })}
    </div>
  )
}

export function TripsTable({ trips, onRowClick, onUpdate, onCall, onMap, onFlag }: TripsTableProps) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-[#e8ebef] bg-white shadow-[0_1px_2px_rgba(16,24,40,.04)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] border-collapse">
          <thead>
            <tr className="border-b border-[#e6e9ee] bg-[#fafbfc]">
              <th className={th}>Trip / Client</th>
              <th className={th}>Vehicle / Driver</th>
              <th className={th}>Route</th>
              <th className={cn(th, "min-w-[230px]")}>Progress</th>
              <th className={th}>ETA</th>
              <th className={th}>Last update</th>
              <th className={cn(th, "text-right")}>Actions</th>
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
                  className="cursor-pointer border-b border-[#f0f2f5] hover:bg-[#fafbfc]"
                  style={{ boxShadow: delayed ? "inset 3px 0 0 #dc2626" : "none" }}
                >
                  <td className={td}>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-mono text-[12.5px] font-semibold text-[#14171c]">{t.id}</span>
                      <span className="text-xs font-semibold whitespace-nowrap text-[#667085]">{t.client}</span>
                    </div>
                  </td>
                  <td className={td}>
                    <div className="flex items-center gap-[9px]">
                      <div className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#64748b] to-[#475569] text-[11px] font-bold text-white">
                        {t.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="font-mono text-xs font-semibold whitespace-nowrap text-[#14171c]">{t.vehicle}</div>
                        <div className="text-[11px] whitespace-nowrap text-[#98a2b3]">{t.driver}</div>
                      </div>
                    </div>
                  </td>
                  <td className={td}>
                    <span className="inline-flex items-center gap-[5px] whitespace-nowrap" title={`${t.origin} → ${t.dest}`}>
                      <span className="text-[12.5px] font-semibold text-[#344054]">{t.origin}</span>
                      <ArrowRight className="size-3 text-[#c3cad4]" strokeWidth={2.4} />
                      <span className="text-[12.5px] font-semibold text-[#344054]">{t.dest}</span>
                    </span>
                  </td>
                  <td className={td}>
                    <Stepper trip={t} />
                  </td>
                  <td className={td}>
                    <div className="flex flex-col gap-px">
                      <span className="text-[12.5px] font-bold whitespace-nowrap text-[#14171c]">{t.curEta}</span>
                      <span className="text-[11px] font-bold" style={{ color: etaDeltaColor(t) }}>
                        {etaDeltaText(t)}
                      </span>
                    </div>
                  </td>
                  <td className={td}>
                    <span
                      className={cn(
                        "text-[11.5px] whitespace-nowrap",
                        freshness === "veryStale" && "inline-block rounded-full bg-[#fbe9e9] px-[9px] py-[3px] font-bold text-[#c0261c]",
                        freshness === "stale" && "inline-block rounded-full bg-[#fbf1e0] px-[9px] py-[3px] font-bold text-[#b45309]",
                        freshness === "fresh" && "text-[#98a2b3]"
                      )}
                    >
                      {ago(t.updateMin)}
                    </span>
                  </td>
                  <td className={cn(td, "text-right")} onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-[5px]">
                      <button
                        onClick={() => onUpdate(t.id)}
                        className="rounded-lg border border-[#2563eb] bg-[#eef4ff] px-[11px] py-1.5 text-xs font-bold whitespace-nowrap text-[#1d4ed8]"
                      >
                        Update
                      </button>
                      <button
                        onClick={() => onCall(t)}
                        title="Call driver"
                        className="flex size-7 flex-shrink-0 items-center justify-center rounded-lg border border-[#e3e7ec] bg-white text-[#667085] hover:bg-[#f4f6f8]"
                      >
                        <Phone className="size-3.5" strokeWidth={1.9} />
                      </button>
                      <button
                        onClick={() => onMap(t)}
                        title="View on map"
                        className="flex size-7 flex-shrink-0 items-center justify-center rounded-lg border border-[#e3e7ec] bg-white text-[#667085] hover:bg-[#f4f6f8]"
                      >
                        <MapPin className="size-3.5" strokeWidth={1.9} />
                      </button>
                      <button
                        onClick={() => onFlag(t.id)}
                        title="Flag issue"
                        className="flex size-7 flex-shrink-0 items-center justify-center rounded-lg border border-[#f2d9b8] bg-[#fef7ec] text-[#b45309] hover:bg-[#fdefd8]"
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
          <div className="text-[15px] font-extrabold">No active trips match</div>
          <div className="mt-[5px] text-[13px] text-[#98a2b3]">Adjust the filters above to see more.</div>
        </div>
      )}
    </div>
  )
}
