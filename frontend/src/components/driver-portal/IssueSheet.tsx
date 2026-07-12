import { Check, CircleHelp, Clock, Package, Paperclip, TriangleAlert, Wrench, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { PortalSheet } from "@/components/driver-portal/PortalSheet"
import type { UseDriverPortal } from "@/hooks/useDriverPortal"
import type { IssueTypeKey } from "@/types/driver-portal"

const ISSUE_ICON: Record<IssueTypeKey, LucideIcon> = {
  breakdown: Wrench,
  delay: Clock,
  accident: TriangleAlert,
  cargo: Package,
  other: CircleHelp,
}

interface IssueSheetProps {
  dp: UseDriverPortal
}

export function IssueSheet({ dp }: IssueSheetProps) {
  if (!dp.issueOpen) return null

  return (
    <PortalSheet onClose={dp.closeIssue}>
      {dp.issueStage === "form" ? (
        <>
          <div className="text-xl font-extrabold tracking-tight">Report an issue</div>
          <div className="mt-0.5 mb-4.5 text-[13px] text-[#98a2b3]">What's happening on the road?</div>

          <div className="grid grid-cols-3 gap-2.5">
            {dp.issueTypeDefs.map((i) => {
              const on = dp.issueType === i.key
              const Icon = ISSUE_ICON[i.key]
              return (
                <button
                  key={i.key}
                  onClick={() => dp.setIssueType(i.key)}
                  className={cn(
                    "flex flex-col items-center gap-2 rounded-[13px] border-[1.5px] px-2 py-3.75",
                    on ? "border-[#dc2626] bg-[#fbe9e9] text-[#c0261c]" : "border-[#e3e7ec] bg-white text-[#475467]"
                  )}
                >
                  <Icon className="size-4.5" strokeWidth={1.8} />
                  <span className="text-[12.5px] font-bold">{i.label}</span>
                </button>
              )
            })}
          </div>

          <label className="mt-4.5 mb-2 block text-[12.5px] font-bold text-[#475467]">Description</label>
          <textarea
            value={dp.issueDesc}
            onChange={(e) => dp.setIssueDesc(e.target.value)}
            placeholder="Describe the issue…"
            className="min-h-[70px] w-full rounded-xl border-[1.5px] border-[#d5dae1] p-3 text-[15px] leading-relaxed text-[#14171c] outline-none"
          />

          <label
            className={cn(
              "mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-[11px] border border-dashed px-3.5 py-3",
              dp.attached ? "border-[#93d3ac] bg-[#f4fbf6] text-[#15803d]" : "border-[#d5dae1] bg-white text-[#667085]"
            )}
          >
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) dp.onAttachPhoto(file)
                e.target.value = ""
              }}
            />
            <Paperclip className="size-4" strokeWidth={1.9} />
            <span className="text-[13.5px] font-bold">{dp.attached ? "Photo attached ✓" : "Attach a photo"}</span>
          </label>

          <button
            onClick={dp.onSubmitIssue}
            className="mt-4.5 w-full rounded-2xl border-none bg-[#dc2626] py-4 text-base font-extrabold text-white shadow-[0_4px_14px_rgba(220,38,38,.32)] hover:brightness-110"
          >
            Submit report
          </button>
        </>
      ) : (
        <div className="flex flex-col items-center px-4 pt-7 pb-5">
          <div className="flex size-18 items-center justify-center rounded-full bg-[#d97706] shadow-[0_8px_22px_rgba(217,119,6,.4)]">
            <Check className="size-10 text-white" strokeWidth={2.4} />
          </div>
          <div className="mt-5 text-xl font-extrabold">Reported.</div>
          <div className="mt-1.75 text-center text-sm text-[#98a2b3]">Your dispatcher has been notified and will follow up.</div>
          <button onClick={dp.closeIssue} className="mt-5 rounded-[11px] border-none bg-[#f4f6f8] px-7 py-3 text-sm font-bold text-[#475467]">
            Done
          </button>
        </div>
      )}
    </PortalSheet>
  )
}
