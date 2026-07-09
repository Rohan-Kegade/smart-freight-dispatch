import { ArrowRight, ChevronRight, Repeat } from "lucide-react"
import type { UseDriverPortal } from "@/hooks/useDriverPortal"

interface ScheduleViewProps {
  dp: UseDriverPortal
}

export function ScheduleView({ dp }: ScheduleViewProps) {
  return (
    <>
      <div className="text-2xl font-extrabold tracking-tight">My Schedule</div>
      <div className="mt-0.5 mb-5.5 text-[13.5px] text-[#98a2b3]">Next 7 days</div>

      {dp.scheduleGroups.map((g) => (
        <div key={g.label} className="mb-5">
          <div className="mb-2.75 flex items-center gap-2.25 text-[13px] font-extrabold text-[#475467]">
            {g.label}
            <span className="rounded-full bg-[#e6e9ee] px-2 py-px text-[11px] font-bold text-[#98a2b3]">{g.trips.length}</span>
          </div>
          <div className="flex flex-col gap-2.5">
            {g.trips.map((t) => (
              <div
                key={t.id}
                onClick={() => dp.openTripDetail({ when: g.label, ...t })}
                className="flex cursor-pointer items-center gap-3.5 rounded-[14px] border border-[#eef1f4] bg-white px-4 py-3.5 transition-colors hover:border-[#c9ddfb] hover:bg-[#fbfdff]"
              >
                <div className="flex min-w-[46px] flex-shrink-0 flex-col items-center">
                  <span className="text-[15px] font-extrabold text-[#14171c]">{t.time}</span>
                  <span className="text-[11px] text-[#98a2b3]">{t.dur}</span>
                </div>
                <div className="w-px flex-shrink-0 self-stretch bg-[#eef1f4]" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.75">
                    <span className="text-sm font-bold whitespace-nowrap">{t.origin}</span>
                    <ArrowRight className="size-3.25 text-[#c3cad4]" strokeWidth={2.4} />
                    <span className="text-sm font-bold whitespace-nowrap">{t.dest}</span>
                    {t.recurring && <Repeat className="size-2.75 flex-shrink-0 text-[#6d28d9]" strokeWidth={2.6} />}
                  </div>
                  <div className="mt-0.75 text-xs text-[#98a2b3]">
                    {t.client} · {t.vehicle}
                  </div>
                </div>
                <ChevronRight className="size-4.5 flex-shrink-0 text-[#c3cad4]" strokeWidth={2.2} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </>
  )
}
