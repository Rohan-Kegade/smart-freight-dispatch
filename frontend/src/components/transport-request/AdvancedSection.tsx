import { ChevronDown, RotateCw } from "lucide-react"
import { cn } from "@/lib/utils"
import { FieldLabel } from "@/components/transport-request/FieldLabel"
import { ToggleSwitch } from "@/components/vehicle-master/ToggleSwitch"
import type { UseTransportRequest } from "@/hooks/useTransportRequest"
import type { RequestFrequency } from "@/types/transport-request"

interface AdvancedSectionProps {
  tr: UseTransportRequest
}

const vehicleOptions = [
  { v: "", l: "No preference" },
  { v: "mini", l: "Mini Truck" },
  { v: "flatbed", l: "Flatbed" },
  { v: "reefer", l: "Refrigerated" },
  { v: "container", l: "Container Trailer" },
  { v: "van", l: "Van" },
]

const frequencies: RequestFrequency[] = ["daily", "weekly", "custom"]

const inputBase = "w-full rounded-[10px] border border-[#d5dae1] bg-white px-3 py-2.5 text-[13.5px] text-[#14171c] outline-none"

export function AdvancedSection({ tr }: AdvancedSectionProps) {
  const { form, advancedOpen } = tr
  const freqSummary =
    form.frequency === "daily" ? "runs every day" : form.frequency === "weekly" ? "runs weekly on the same day" : "custom schedule"

  return (
    <div className="animate-in fade-in slide-in-from-bottom-1 rounded-[14px] border border-[#e8ebef] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,.04)] duration-200">
      <button onClick={tr.toggleAdvanced} className="flex w-full items-center justify-between gap-3 border-none bg-transparent p-0 text-left">
        <div className="flex items-center gap-[11px]">
          <span className="flex size-[26px] flex-shrink-0 items-center justify-center rounded-lg bg-[#eef1f4] text-[12.5px] font-extrabold text-[#475467]">D</span>
          <div>
            <div className="text-[15px] font-extrabold tracking-tight">Preferences & Constraints</div>
            <div className="mt-px text-xs text-[#98a2b3]">Advanced options — usually left blank</div>
          </div>
        </div>
        <ChevronDown className={cn("size-[18px] flex-shrink-0 text-[#98a2b3] transition-transform", advancedOpen && "rotate-180")} strokeWidth={2.2} />
      </button>

      {advancedOpen && (
        <div className="animate-in fade-in slide-in-from-bottom-1 mt-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <FieldLabel label="Preferred vehicle type" optional />
              <div className="relative">
                <select
                  value={form.prefVehicle}
                  onChange={(e) => tr.setField("prefVehicle", e.target.value)}
                  className={cn(inputBase, "cursor-pointer appearance-none pr-9")}
                >
                  {vehicleOptions.map((o) => (
                    <option key={o.v} value={o.v}>
                      {o.l}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-[#98a2b3]" strokeWidth={2.2} />
              </div>
            </div>

            <div>
              <FieldLabel label="Preferred / excluded driver" optional />
              <input
                value={form.prefDriver}
                onChange={(e) => tr.setField("prefDriver", e.target.value)}
                placeholder="e.g. prefer Ramesh Kumar"
                className={inputBase}
              />
            </div>

            <div>
              <FieldLabel label="Budget / rate expectation" optional />
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-bold text-[#98a2b3]">₹</span>
                <input
                  type="number"
                  value={form.budget}
                  onChange={(e) => tr.setField("budget", e.target.value)}
                  placeholder="0"
                  className={cn(inputBase, "pl-8")}
                />
              </div>
            </div>
          </div>

          <div className={cn("mt-3.5 rounded-xl border p-3.5 transition-colors", form.recurring ? "border-[#e5daf9] bg-[#f7f4fd]" : "border-[#eef1f4] bg-[#f8fafc]")}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[13.5px] font-bold text-[#14171c]">Recurring request</div>
                <div className="mt-0.5 text-xs text-[#98a2b3]">Converts this into a standing Scheduled Route instead of a one-off.</div>
              </div>
              <ToggleSwitch on={form.recurring} onToggle={tr.toggleRecurring} />
            </div>

            {form.recurring && (
              <div className="mt-3.5 flex flex-col gap-2.5 border-t border-[#eadffb] pt-3.5">
                <span className="text-xs font-semibold text-[#475467]">Frequency</span>
                <div className="flex flex-wrap gap-2">
                  {frequencies.map((f) => {
                    const on = form.frequency === f
                    return (
                      <button
                        key={f}
                        onClick={() => tr.setFrequency(f)}
                        className={cn(
                          "rounded-[9px] border-[1.5px] px-[15px] py-[7px] text-[12.5px] font-bold capitalize",
                          on ? "border-[#6d28d9] bg-[#f0eafc] text-[#6d28d9]" : "border-[#e3e7ec] bg-white text-[#667085]"
                        )}
                      >
                        {f}
                      </button>
                    )
                  })}
                </div>
                <div className="flex items-center gap-[7px] rounded-[9px] bg-[#f0eafc] px-[11px] py-2 text-xs font-semibold text-[#6d28d9]">
                  <RotateCw className="size-3.5 flex-shrink-0" strokeWidth={2} />
                  Saved to <strong className="font-bold">Scheduled Routes</strong> — {freqSummary}.
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
