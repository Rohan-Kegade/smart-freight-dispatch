import { ChevronDown, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ExceptionSeverity, ExceptionType, FlagModalState, Trip } from "@/types/trip-tracking"

interface FlagIssueModalProps {
  trip: Trip
  state: FlagModalState
  onTypeChange: (type: ExceptionType) => void
  onSeverityChange: (sev: ExceptionSeverity) => void
  onDescChange: (value: string) => void
  onClose: () => void
  onCreate: () => void
}

const inputClass = "w-full rounded-[10px] border border-[#d5dae1] bg-white px-3 py-2.5 text-[13.5px] text-[#14171c] outline-none"

export function FlagIssueModal({ trip, state, onTypeChange, onSeverityChange, onDescChange, onClose, onCreate }: FlagIssueModalProps) {
  const sevBtn = (k: ExceptionSeverity, on: boolean) =>
    cn(
      "flex-1 rounded-[10px] border-[1.5px] px-2.5 py-2.5 text-[13px] font-bold",
      on
        ? k === "critical"
          ? "border-[#dc2626] bg-[#fbe9e9] text-[#c0261c]"
          : "border-[#d97706] bg-[#fbf1e0] text-[#b45309]"
        : "border-[#e3e7ec] bg-white text-[#667085]"
    )

  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[170] bg-[rgba(8,12,20,.5)] duration-150" onClick={onClose} />
      <div className="animate-in zoom-in-95 fixed top-1/2 left-1/2 z-[180] max-h-[90vh] w-[92vw] max-w-[440px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-[22px] shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
        <div className="mb-3.5 flex items-start justify-between gap-2.5">
          <div>
            <div className="text-[17px] font-extrabold tracking-tight">Flag an issue</div>
            <div className="mt-0.5 text-[12.5px] text-[#98a2b3]">
              <span className="font-mono">{trip.id}</span> · {trip.client}
            </div>
          </div>
          <button onClick={onClose} className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border-none bg-[#f4f6f8] text-[#667085]">
            <X className="size-[18px]" strokeWidth={2} />
          </button>
        </div>

        <label className="mb-[7px] block text-xs font-semibold text-[#475467]">Exception type</label>
        <div className="relative mb-3.5">
          <select
            value={state.type}
            onChange={(e) => onTypeChange(e.target.value as ExceptionType)}
            className={cn(inputClass, "cursor-pointer appearance-none pr-[34px]")}
          >
            <option value="delay">Delay</option>
            <option value="breakdown">Breakdown</option>
            <option value="unresponsive">Unresponsive driver</option>
            <option value="deviation">Route Deviation</option>
            <option value="complaint">Client Complaint</option>
            <option value="other">Other</option>
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-[#98a2b3]" strokeWidth={2.2} />
        </div>

        <label className="mb-[7px] block text-xs font-semibold text-[#475467]">Severity</label>
        <div className="mb-3.5 flex gap-2">
          <button onClick={() => onSeverityChange("warning")} className={sevBtn("warning", state.sev === "warning")}>
            Warning
          </button>
          <button onClick={() => onSeverityChange("critical")} className={sevBtn("critical", state.sev === "critical")}>
            Critical
          </button>
        </div>

        <label className="mb-[7px] block text-xs font-semibold text-[#475467]">Description</label>
        <textarea
          value={state.desc}
          onChange={(e) => onDescChange(e.target.value)}
          placeholder="Describe the issue — what happened, where, expected impact…"
          className={cn(inputClass, "min-h-16 leading-[1.5]")}
        />

        <div className="mt-[18px] flex gap-2.5">
          <button onClick={onClose} className="flex-1 rounded-[10px] border border-[#d5dae1] bg-white py-[11px] text-[13.5px] font-bold text-[#475467]">
            Cancel
          </button>
          <button
            onClick={onCreate}
            className="flex-[2] rounded-[10px] border-none bg-[#dc2626] py-[11px] text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(220,38,38,.3)] hover:brightness-110"
          >
            Create exception
          </button>
        </div>
      </div>
    </>
  )
}
