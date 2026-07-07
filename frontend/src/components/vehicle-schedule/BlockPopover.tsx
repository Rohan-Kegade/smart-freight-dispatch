import { ArrowRight, Plus, RotateCw } from "lucide-react"
import type { UseVehicleSchedule } from "@/hooks/useVehicleSchedule"

interface BlockPopoverProps {
  popover: NonNullable<UseVehicleSchedule["popover"]>
  onClose: () => void
}

export function BlockPopover({ popover, onClose }: BlockPopoverProps) {
  const isBlock = popover.kind === "block"

  return (
    <>
      <div className="fixed inset-0 z-[150]" onClick={onClose} />
      <div
        className="animate-in fade-in zoom-in-95 fixed z-[160] w-80 rounded-2xl border border-[#e6e9ee] bg-white p-4 shadow-[0_16px_48px_rgba(8,12,20,.24)] duration-150"
        style={{ left: popover.x, top: popover.y }}
      >
        {isBlock ? (
          <>
            <div className="mb-3 flex items-start justify-between gap-2.5">
              <div className="min-w-0">
                <div className="font-mono text-[11px] font-semibold text-[#98a2b3]">{popover.reqId}</div>
                <div className="mt-0.5 text-base font-extrabold tracking-tight">{popover.client}</div>
              </div>
              <div className="flex flex-shrink-0 items-center gap-1.5">
                {popover.recurring && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#f0eafc] px-2 py-[3px] text-[10.5px] font-bold text-[#6d28d9]">
                    <RotateCw className="size-[11px]" strokeWidth={2.6} />
                    Recurring
                  </span>
                )}
                <span
                  className="inline-flex items-center gap-1.5 rounded-full py-[3px] pr-[9px] pl-[7px] text-[11px] font-bold whitespace-nowrap"
                  style={{ background: popover.statusBg, color: popover.statusColor }}
                >
                  <span className="size-1.5 rounded-full" style={{ background: popover.statusDot }} />
                  {popover.statusLabel}
                </span>
              </div>
            </div>

            <div className="mb-3 flex items-center gap-2 rounded-[10px] border border-[#eef1f4] bg-[#f8fafc] px-3 py-2.5">
              <span className="text-[13px] font-bold text-[#14171c]">{popover.origin}</span>
              <ArrowRight className="size-4 flex-shrink-0 text-[#98a2b3]" strokeWidth={2} />
              <span className="text-[13px] font-bold text-[#14171c]">{popover.dest}</span>
            </div>

            <div className="grid grid-cols-2 gap-x-3.5 gap-y-[11px]">
              {popover.fields.map((f) => (
                <div key={f.label}>
                  <div className="text-[10px] font-bold tracking-[.05em] text-[#98a2b3] uppercase">{f.label}</div>
                  <div className="mt-0.5 text-[13px] font-semibold text-[#344054]">{f.value}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex gap-2">
              <button
                onClick={popover.onReassign}
                className="flex-1 rounded-[9px] border-none bg-[#2563eb] py-2.5 text-[13px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
              >
                Reassign vehicle
              </button>
              <button
                onClick={popover.onViewTrip}
                className="flex-1 rounded-[9px] border border-[#d5dae1] bg-white py-2.5 text-[13px] font-bold text-[#475467] hover:bg-[#f4f6f8]"
              >
                View trip
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="mb-2.5 flex items-center gap-[9px]">
              <div className="flex size-8 flex-shrink-0 items-center justify-center rounded-[9px] bg-[#e7f6ec] text-[#15803d]">
                <Plus className="size-[18px]" strokeWidth={2.2} />
              </div>
              <div>
                <div className="text-[15px] font-extrabold tracking-tight">Create request</div>
                <div className="text-xs text-[#98a2b3]">Vehicle is idle in this window</div>
              </div>
            </div>

            <div className="mb-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2.5 rounded-[9px] border border-[#eef1f4] bg-[#f8fafc] px-3 py-2.5">
                <span className="text-xs font-semibold text-[#98a2b3]">Vehicle</span>
                <span className="font-mono text-[13px] font-semibold text-[#14171c]">{popover.plate}</span>
              </div>
              <div className="flex items-center justify-between gap-2.5 rounded-[9px] border border-[#eef1f4] bg-[#f8fafc] px-3 py-2.5">
                <span className="text-xs font-semibold text-[#98a2b3]">Slot</span>
                <span className="text-[13px] font-semibold text-[#14171c]">{popover.slotLabel}</span>
              </div>
            </div>

            <button
              onClick={popover.onCreate}
              className="w-full rounded-[10px] border-none bg-[#2563eb] py-[11px] text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
            >
              Pre-fill new request →
            </button>
          </>
        )}
      </div>
    </>
  )
}
