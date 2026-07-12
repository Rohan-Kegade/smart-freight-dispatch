import { ArrowRight, Phone, Truck, TriangleAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import type { UseDriverPortal } from "@/hooks/useDriverPortal"

const STAGE_DOT_COLOR: Record<string, string> = {
  pickup: "#94a3b8",
  transit: "#1e3a8a",
  drop: "#d97706",
  delivered: "#16a34a",
}

interface HomeViewProps {
  dp: UseDriverPortal
}

export function HomeView({ dp }: HomeViewProps) {
  const trip = dp.activeTrip

  return (
    <>
      <div className="mb-4.5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-11.5 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#64748b] to-[#475569] text-base font-bold text-white">
            {dp.driverProfile.initials}
          </div>
          <div className="min-w-0">
            <div className="text-[17px] leading-tight font-extrabold tracking-tight">Hi, {dp.driverProfile.name.split(" ")[0]}</div>
            <div className="text-[12.5px] text-[#98a2b3]">{dp.today}</div>
          </div>
        </div>
        <div className="flex flex-shrink-0 items-center gap-2.25">
          <span className={cn("text-[12.5px] font-bold", dp.available ? "text-[#15803d]" : "text-[#98a2b3]")}>{dp.available ? "Available" : "On Leave"}</span>
          <button
            onClick={dp.toggleAvail}
            className={cn("relative h-[27px] w-[46px] flex-shrink-0 rounded-full border-none transition-colors", dp.available ? "bg-[#16a34a]" : "bg-[#cdd3db]")}
          >
            <span
              className="absolute top-[3px] size-[21px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,.3)] transition-[left]"
              style={{ left: dp.available ? 22 : 3 }}
            />
          </button>
        </div>
      </div>

      {dp.hasActiveTrip ? (
        <div className="rounded-[18px] border border-[#eef1f4] bg-white p-5 shadow-[0_2px_10px_rgba(16,24,40,.06)]">
          <div className="mb-4 flex items-center justify-between gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e0e9fb] px-2.75 py-1 text-xs font-bold text-[#1e3a8a]">
              <span className="size-1.75 flex-shrink-0 rounded-full" style={{ background: STAGE_DOT_COLOR[dp.stage] }} />
              {dp.STAGE_LABEL[dp.stage]}
            </span>
            <span className="font-mono text-xs font-semibold text-[#98a2b3]">{trip.id}</span>
          </div>

          <div className="flex flex-col">
            <div className="flex items-start gap-3">
              <span className="mt-0.75 size-3.25 flex-shrink-0 rounded-full border-[3px] border-[#dcf3e4] bg-[#16a34a]" />
              <div>
                <div className="text-xl leading-tight font-extrabold tracking-tight">{trip.origin}</div>
                <div className="mt-0.5 text-xs text-[#98a2b3]">Pickup · {trip.pickupTime}</div>
              </div>
            </div>
            <div className="ml-[9px] my-0.5 h-5.5 w-0.5 bg-[#e3e7ec]" />
            <div className="flex items-start gap-3">
              <span className="mt-0.75 size-3.25 flex-shrink-0 rounded-full border-[3px] border-[#fbe0e0] bg-[#dc2626]" />
              <div>
                <div className="text-xl leading-tight font-extrabold tracking-tight">{trip.dest}</div>
                <div className="mt-0.5 text-xs text-[#98a2b3]">Drop · est. {trip.dropTime}</div>
              </div>
            </div>
          </div>

          <div className="mt-4.5 mb-1 grid grid-cols-3 gap-3 border-t border-[#f0f2f5] pt-4">
            <div>
              <div className="mb-0.75 text-[10px] font-bold tracking-[.04em] text-[#98a2b3] uppercase">Client</div>
              <div className="text-[13px] font-bold text-[#344054]">{trip.client}</div>
            </div>
            <div>
              <div className="mb-0.75 text-[10px] font-bold tracking-[.04em] text-[#98a2b3] uppercase">Cargo</div>
              <div className="text-[13px] font-bold text-[#344054]">{trip.cargo}</div>
            </div>
            <div>
              <div className="mb-0.75 text-[10px] font-bold tracking-[.04em] text-[#98a2b3] uppercase">Vehicle</div>
              <div className="flex items-center gap-1 text-[13px] font-bold text-[#344054]">
                <Truck className="size-3.25 text-[#0e7490]" strokeWidth={2} />
                {trip.vehicle}
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-start justify-between px-0.5">
            {dp.STAGES.map((k, i) => {
              const reached = i <= dp.stageIdx
              const isCur = i === dp.stageIdx
              return (
                <div key={k} className="flex flex-1 items-start last:flex-none">
                  <div className="flex w-[54px] flex-col items-center gap-1.5">
                    <div
                      className={cn("flex size-5.5 items-center justify-center rounded-full", reached ? (isCur ? "bg-[#2563eb]" : "bg-[#16a34a]") : "border-2 border-[#d5dae1] bg-white")}
                      style={isCur ? { boxShadow: "0 0 0 4px rgba(37,99,235,.18)" } : undefined}
                    >
                      {reached && (
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="4 12 10 18 20 6" />
                        </svg>
                      )}
                    </div>
                    <span className={cn("text-center text-[9.5px] leading-tight font-bold", isCur ? "text-[#2563eb]" : reached ? "text-[#15803d]" : "text-[#b4bdc9]")}>
                      {dp.STAGE_LABEL[k].replace("Arrived at Drop", "Arrived")}
                    </span>
                  </div>
                  {i < dp.STAGES.length - 1 && <div className={cn("mt-2.5 h-[3px] min-w-2 flex-1 rounded", i < dp.stageIdx ? "bg-[#16a34a]" : "bg-[#e3e7ec]")} />}
                </div>
              )
            })}
          </div>

          <button
            onClick={dp.advanceStage}
            className={cn(
              "mt-5 flex w-full items-center justify-center gap-2.25 rounded-[14px] border-none py-4.25 text-[17px] font-extrabold text-white hover:brightness-110",
              dp.stage === "drop" ? "bg-[#16a34a] shadow-[0_4px_14px_rgba(22,163,74,.34)]" : "bg-[#2563eb] shadow-[0_4px_14px_rgba(37,99,235,.32)]"
            )}
          >
            {dp.NEXT_ACTION[dp.stage] ?? "Completed"}
            <ArrowRight className="size-4.5" strokeWidth={2.4} />
          </button>

          <div className="mt-3 flex gap-2.5">
            <button onClick={dp.onCallDispatch} className="flex flex-1 items-center justify-center gap-1.75 rounded-xl border border-[#dfe3e8] bg-white py-3.25 text-[13.5px] font-bold text-[#344054] hover:bg-[#eef1f4]">
              <Phone className="size-4.25" strokeWidth={1.9} />
              Call dispatcher
            </button>
            <button onClick={dp.openIssue} className="flex flex-1 items-center justify-center gap-1.75 rounded-xl border border-[#f2d9b8] bg-[#fef7ec] py-3.25 text-[13.5px] font-bold text-[#b45309] hover:bg-[#fdefd8]">
              <TriangleAlert className="size-4.25" strokeWidth={1.9} />
              Report an issue
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-col items-center rounded-[18px] border border-[#eef1f4] bg-white px-6 py-10">
            <div className="flex size-20.5 items-center justify-center rounded-[22px] bg-[#f1f5f9]">
              <Truck className="size-10 text-[#94a3b8]" strokeWidth={1.5} />
            </div>
            <div className="mt-4 text-lg font-extrabold">No trips right now</div>
            <div className="mt-1.5 text-center text-sm text-[#98a2b3]">You're all clear. Your next assignment will appear here.</div>
          </div>
          {dp.nextTrip && (
            <>
              <div className="mt-5.5 mb-2.5 text-xs font-bold tracking-[.05em] text-[#98a2b3] uppercase">Next up</div>
              <div onClick={dp.onOpenNext} className="cursor-pointer rounded-2xl border border-[#eef1f4] bg-white p-4">
                <div className="flex items-center justify-between gap-2.5">
                  <span className="text-[13px] font-bold text-[#475467]">{dp.nextTrip.when}</span>
                  <span className="font-mono text-[11.5px] text-[#98a2b3]">{dp.nextTrip.id}</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-[15px] font-bold">{dp.nextTrip.origin}</span>
                  <ArrowRight className="size-3.75 text-[#c3cad4]" strokeWidth={2.4} />
                  <span className="text-[15px] font-bold">{dp.nextTrip.dest}</span>
                </div>
                <div className="mt-1.5 text-[12.5px] text-[#98a2b3]">
                  {dp.nextTrip.client} · {dp.nextTrip.vehicle}
                </div>
              </div>
            </>
          )}
        </>
      )}
    </>
  )
}
