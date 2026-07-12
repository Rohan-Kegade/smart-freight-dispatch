import { Camera, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { PortalSheet } from "@/components/driver-portal/PortalSheet"
import type { UseDriverPortal } from "@/hooks/useDriverPortal"

interface DeliverSheetProps {
  dp: UseDriverPortal
}

export function DeliverSheet({ dp }: DeliverSheetProps) {
  if (!dp.deliverOpen) return null

  return (
    <PortalSheet onClose={dp.closeDeliver}>
      {dp.deliverStage === "form" ? (
        <>
          <div className="text-xl font-extrabold tracking-tight">Confirm delivery</div>
          <div className="mt-0.5 mb-4.5 text-[13px] text-[#98a2b3]">
            <span className="font-mono">{dp.activeTrip.id}</span> · {dp.activeTrip.dest}
          </div>

          <label className="mb-2 block text-[12.5px] font-bold text-[#475467]">Recipient name</label>
          <input
            value={dp.recipient}
            onChange={(e) => dp.setRecipient(e.target.value)}
            placeholder="Who received the cargo?"
            className="w-full rounded-xl border-[1.5px] border-[#d5dae1] px-[15px] py-3.5 text-base text-[#14171c] outline-none"
          />

          <label className="mt-4 mb-2 block text-[12.5px] font-bold text-[#475467]">Proof of delivery</label>
          <label
            className={cn(
              "flex min-h-[120px] w-full cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed",
              dp.photoCaptured ? "border-[#93d3ac] bg-[#f4fbf6]" : "border-[#d5dae1] bg-[#fafbfc]"
            )}
          >
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) dp.onCapturePhoto(file)
                e.target.value = ""
              }}
            />
            {dp.photoCaptured ? (
              <div className="flex flex-col items-center">
                <Check className="size-6.5 text-[#15803d]" strokeWidth={2.4} />
                <span className="mt-1.5 text-[13px] font-bold text-[#15803d]">Photo captured</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <Camera className="size-7.5 text-[#98a2b3]" strokeWidth={1.7} />
                <span className="text-[13.5px] font-bold text-[#667085]">Take photo of proof</span>
              </div>
            )}
          </label>

          <label className="mt-4 mb-2 block text-[12.5px] font-bold text-[#475467]">
            Notes <span className="text-[11px] font-medium text-[#b4bdc9]">optional</span>
          </label>
          <textarea
            value={dp.deliverNotes}
            onChange={(e) => dp.setDeliverNotes(e.target.value)}
            placeholder="Any comments about the delivery…"
            className="min-h-[70px] w-full rounded-xl border-[1.5px] border-[#d5dae1] p-3 text-[15px] leading-relaxed text-[#14171c] outline-none"
          />

          <button
            onClick={dp.onConfirmDeliver}
            className="mt-5 w-full rounded-2xl border-none bg-[#16a34a] py-4 text-base font-extrabold text-white shadow-[0_4px_14px_rgba(22,163,74,.34)] hover:brightness-110"
          >
            Confirm delivery
          </button>
        </>
      ) : (
        <div className="flex flex-col items-center px-4 pt-7 pb-5">
          <div className="flex size-19.5 items-center justify-center rounded-full bg-[#16a34a] shadow-[0_8px_22px_rgba(22,163,74,.4)]">
            <Check className="size-11 text-white" strokeWidth={2.6} />
          </div>
          <div className="mt-5 text-[22px] font-extrabold">Delivered! Great work.</div>
          <div className="mt-1.75 text-center text-sm text-[#98a2b3]">Trip {dp.activeTrip.id} is complete. Returning home…</div>
        </div>
      )}
    </PortalSheet>
  )
}
