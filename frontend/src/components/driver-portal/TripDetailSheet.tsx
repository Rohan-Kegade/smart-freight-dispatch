import { CircleAlert, CircleCheck } from "lucide-react"
import { PortalSheet } from "@/components/driver-portal/PortalSheet"
import type { UseDriverPortal } from "@/hooks/useDriverPortal"

interface TripDetailSheetProps {
  dp: UseDriverPortal
}

export function TripDetailSheet({ dp }: TripDetailSheetProps) {
  if (!dp.detail) return null
  const detail = dp.detail

  return (
    <PortalSheet onClose={dp.closeDetail}>
      <div className="mb-1 flex items-center justify-between gap-2.5">
        <div className="text-xl font-extrabold tracking-tight">{detail.completed ? "Completed trip" : "Upcoming trip"}</div>
        <span
          className={
            detail.completed
              ? "rounded-full bg-[#dcf3e4] px-2.75 py-1 text-[12.5px] font-bold text-[#15803d]"
              : "rounded-full bg-[#e6effd] px-2.75 py-1 text-[12.5px] font-bold text-[#1d4ed8]"
          }
        >
          {detail.when}
        </span>
      </div>
      <div className="text-[13px] text-[#98a2b3]">
        <span className="font-mono">{detail.id}</span>
      </div>

      <div className="mt-3.5 flex flex-col">
        <div className="flex items-start gap-3">
          <span className="mt-0.75 size-3.25 flex-shrink-0 rounded-full border-[3px] border-[#dcf3e4] bg-[#16a34a]" />
          <div>
            <div className="text-xl leading-tight font-extrabold tracking-tight">{detail.origin}</div>
            <div className="mt-0.5 text-xs text-[#98a2b3]">Pickup · {detail.pickupTime}</div>
          </div>
        </div>
        <div className="ml-[9px] my-0.5 h-5.5 w-0.5 bg-[#e3e7ec]" />
        <div className="flex items-start gap-3">
          <span className="mt-0.75 size-3.25 flex-shrink-0 rounded-full border-[3px] border-[#fbe0e0] bg-[#dc2626]" />
          <div>
            <div className="text-xl leading-tight font-extrabold tracking-tight">{detail.dest}</div>
            <div className="mt-0.5 text-xs text-[#98a2b3]">Drop · {detail.completed ? "" : "est. "}{detail.dropTime}</div>
          </div>
        </div>
      </div>

      <div className="mt-4.5 grid grid-cols-3 gap-3">
        <div>
          <div className="mb-0.75 text-[10px] font-bold tracking-[.04em] text-[#98a2b3] uppercase">Client</div>
          <div className="text-[13px] font-bold text-[#344054]">{detail.client}</div>
        </div>
        <div>
          <div className="mb-0.75 text-[10px] font-bold tracking-[.04em] text-[#98a2b3] uppercase">Cargo</div>
          <div className="text-[13px] font-bold text-[#344054]">{detail.cargo}</div>
        </div>
        <div>
          <div className="mb-0.75 text-[10px] font-bold tracking-[.04em] text-[#98a2b3] uppercase">Vehicle</div>
          <div className="text-[13px] font-bold text-[#344054]">{detail.vehicle}</div>
        </div>
      </div>

      {detail.completed ? (
        <div className="mt-4.5 flex items-center gap-2.25 rounded-[11px] border border-[#dcf3e4] bg-[#f0fdf4] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#15803d]">
          <CircleCheck className="size-3.75 flex-shrink-0 text-[#16a34a]" strokeWidth={2} />
          Delivered — this trip is complete.
        </div>
      ) : (
        <div className="mt-4.5 flex items-center gap-2.25 rounded-[11px] border border-[#eef1f4] bg-[#f8fafc] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#667085]">
          <CircleAlert className="size-3.75 flex-shrink-0 text-[#98a2b3]" strokeWidth={2} />
          This trip hasn't started yet. Actions unlock at pickup time.
        </div>
      )}

      <button onClick={dp.closeDetail} className="mt-4.5 w-full rounded-xl border border-[#d5dae1] bg-white py-3.5 text-[15px] font-bold text-[#475467]">
        Close
      </button>
    </PortalSheet>
  )
}
