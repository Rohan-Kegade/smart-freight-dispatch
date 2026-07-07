import { ChevronDown, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { overrideDriverOptions, overrideReasonOptions, overrideVehicleOptions } from "@/lib/mock-data/match-assign"
import type { OverrideForm } from "@/types/match-assign"

interface ManualOverrideCardProps {
  open: boolean
  onToggle: () => void
  ov: OverrideForm
  onOvField: <K extends keyof OverrideForm>(key: K, value: OverrideForm[K]) => void
  onConfirm: () => void
}

const selectClass = "w-full cursor-pointer appearance-none rounded-[10px] border border-[#d5dae1] bg-white py-2.5 pr-8 pl-3 text-[13px] text-[#344054]"

export function ManualOverrideCard({ open, onToggle, ov, onOvField, onConfirm }: ManualOverrideCardProps) {
  return (
    <div className="rounded-[14px] border border-dashed border-[#d5dae1] bg-white">
      <button onClick={onToggle} className="flex w-full items-center justify-between gap-3 border-none bg-transparent px-[18px] py-3.5 text-left">
        <div className="flex items-center gap-[9px]">
          <Search className="size-4 text-[#667085]" strokeWidth={1.9} />
          <span className="text-[13.5px] font-bold text-[#344054]">Don't see the right fit? Search manually</span>
        </div>
        <ChevronDown className={cn("size-4 flex-shrink-0 text-[#98a2b3] transition-transform", open && "rotate-180")} strokeWidth={2.2} />
      </button>

      {open && (
        <div className="animate-in fade-in slide-in-from-top-1 border-t border-[#f0f2f5] px-[18px] pt-1 pb-[18px] duration-150">
          <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#475467]">Vehicle type</label>
              <div className="relative">
                <select value={ov.type} onChange={(e) => onOvField("type", e.target.value)} className={selectClass}>
                  <option value="">Any type</option>
                  <option value="mini">Mini Truck</option>
                  <option value="flatbed">Flatbed</option>
                  <option value="reefer">Refrigerated</option>
                  <option value="container">Container Trailer</option>
                  <option value="van">Van</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-[11px] size-3.5 -translate-y-1/2 text-[#98a2b3]" strokeWidth={2.2} />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#475467]">Specific vehicle</label>
              <div className="relative">
                <select value={ov.vehicle} onChange={(e) => onOvField("vehicle", e.target.value)} className={selectClass}>
                  <option value="">Any vehicle</option>
                  {overrideVehicleOptions.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-[11px] size-3.5 -translate-y-1/2 text-[#98a2b3]" strokeWidth={2.2} />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#475467]">Specific driver</label>
              <div className="relative">
                <select value={ov.driver} onChange={(e) => onOvField("driver", e.target.value)} className={selectClass}>
                  <option value="">Any driver</option>
                  {overrideDriverOptions.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-[11px] size-3.5 -translate-y-1/2 text-[#98a2b3]" strokeWidth={2.2} />
              </div>
            </div>
          </div>

          <div className="mt-3.5 rounded-[10px] border border-[#eef1f4] bg-[#fbfbfc] p-3.5">
            <label className="mb-1.5 block text-xs font-semibold text-[#475467]">
              Reason for manual override <span className="text-[#dc2626]">*</span>{" "}
              <span className="text-[11px] font-medium text-[#b0b7c3]">logged for AI accuracy analysis</span>
            </label>
            <div className="flex flex-wrap gap-2">
              <div className="relative min-w-[200px] flex-1">
                <select value={ov.reason} onChange={(e) => onOvField("reason", e.target.value)} className={selectClass}>
                  <option value="">Select a reason…</option>
                  {overrideReasonOptions.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-[11px] size-3.5 -translate-y-1/2 text-[#98a2b3]" strokeWidth={2.2} />
              </div>
              <button onClick={onConfirm} className="rounded-[10px] border-none bg-[#101725] px-4 py-2.5 text-[13px] font-bold whitespace-nowrap text-white">
                Confirm manual assignment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
