import { ArrowRight, Check, ChevronRight, Radio } from "lucide-react"
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { ago, etaDeltaColor, etaDeltaText, isDelayed, MILESTONES, milestoneShortLabel } from "@/lib/trip-tracking-utils"
import type { Trip } from "@/types/trip-tracking"

const STEPS = ["pickup", "transit", "drop"] as const

function MiniStepper({ trip }: { trip: Trip }) {
  const { t: tt } = useTranslation("tripTracking")
  const cur = MILESTONES.indexOf(trip.milestone)
  return (
    <div className="flex w-full min-w-[90px] items-center">
      {STEPS.map((k, i) => {
        const reached = i <= cur
        const isCurrent = i === cur
        return (
          <div key={k} className={cn("flex items-center", i < STEPS.length - 1 && "flex-1")}>
            <span
              title={tt(milestoneShortLabel[k])}
              className={cn("flex size-[13px] flex-shrink-0 items-center justify-center rounded-full", reached ? "" : "border-2 border-[var(--border-default)] bg-[var(--surface-card)]")}
              style={reached ? { background: isCurrent ? "var(--status-blue-dot)" : "var(--status-green-dot)" } : undefined}
            >
              {reached && <Check className="size-2 text-white" strokeWidth={4} />}
            </span>
            {i < STEPS.length - 1 && (
              <span className="h-[3px] flex-1 rounded-full" style={{ background: i < cur ? "var(--status-green-dot)" : "var(--border-subtle)" }} />
            )}
          </div>
        )
      })}
    </div>
  )
}

interface TripTrackingCardProps {
  rows: Trip[]
  activeTotal: number
  delayedCount: number
  onRowClick: (tripId: string) => void
}

export function TripTrackingCard({ rows, activeTotal, delayedCount, onRowClick }: TripTrackingCardProps) {
  const { t } = useTranslation("dashboard")
  const { t: tt } = useTranslation("tripTracking")

  return (
    <div className="flex h-full flex-col rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4.5 shadow-[0_1px_2px_rgba(16,24,40,.04)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="m-0 flex items-center gap-1.5 text-[15px] font-bold tracking-tight">
            <Radio className="size-[13px] text-[var(--status-blue-dot)]" strokeWidth={2.4} />
            {t("Live Trip Tracking")}
          </h2>
          <p className="mt-[3px] mb-0 text-[12.5px] text-[var(--text-subtle)]">
            {delayedCount > 0
              ? t("{{active}} active · {{delayed}} delayed", { active: activeTotal, delayed: delayedCount })
              : t("{{active}} active · all on time", { active: activeTotal })}
          </p>
        </div>
        <Link
          to="/tracking"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold whitespace-nowrap text-[var(--status-blue-dot)]"
        >
          {t("View All Trips")}
          <ChevronRight className="size-[13px]" strokeWidth={2.2} />
        </Link>
      </div>

      <div className="mt-3.5 flex flex-1 flex-col justify-between gap-1">
        {rows.length === 0 && (
          <div className="flex flex-1 items-center justify-center text-[12.5px] text-[var(--text-subtle)]">{t("No active trips right now")}</div>
        )}
        {rows.map((trip) => {
          const delayed = isDelayed(trip)
          return (
            <div
              key={trip.id}
              onClick={() => onRowClick(trip.id)}
              className="flex cursor-pointer items-center gap-3 rounded-md p-1.5 hover:bg-[var(--gantt-row-hover)]"
              style={{ boxShadow: delayed ? "inset 3px 0 0 #dc2626" : "none" }}
            >
              <div className="w-[92px] flex-shrink-0 overflow-hidden">
                <div className="truncate font-mono text-[11px] font-semibold text-[var(--text-heading)]">{trip.vehicle}</div>
                <div className="truncate text-[10px] text-[var(--text-subtle)]">{trip.driver}</div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1 truncate text-[11.5px] font-medium text-[var(--text-body)]" title={`${trip.origin} → ${trip.dest}`}>
                  <span className="truncate">{trip.origin}</span>
                  <ArrowRight className="size-2.5 flex-shrink-0 text-[var(--status-grey-light-dot)]" strokeWidth={2.4} />
                  <span className="truncate">{trip.dest}</span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <MiniStepper trip={trip} />
                  </div>
                  <span className="flex-shrink-0 text-[10px] whitespace-nowrap text-[var(--text-subtle)]">{ago(trip.updateMin, tt)}</span>
                </div>
              </div>

              <div className="w-[64px] flex-shrink-0 text-right">
                <div className="font-mono text-[11.5px] font-bold whitespace-nowrap text-[var(--text-heading)]">{trip.curEta}</div>
                <div className="text-[10px] font-bold whitespace-nowrap" style={{ color: etaDeltaColor(trip) }}>
                  {etaDeltaText(trip, tt)}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
