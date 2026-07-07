import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { FieldLabel } from "@/components/transport-request/FieldLabel"
import { cargoCategoryColor, cargoCategoryList, fieldStateClass } from "@/lib/transport-request-utils"
import type { UseTransportRequest } from "@/hooks/useTransportRequest"

interface CargoDetailsSectionProps {
  tr: UseTransportRequest
}

const unitBtn = (active: boolean) =>
  cn(
    "rounded-md px-[11px] py-1.5 text-xs font-bold",
    active ? "bg-white text-[#14171c] shadow-[0_1px_2px_rgba(16,24,40,.12)]" : "bg-transparent text-[#8b96a5]"
  )

export function CargoDetailsSection({ tr }: CargoDetailsSectionProps) {
  const { form, ai, verify } = tr

  return (
    <div className="animate-in fade-in slide-in-from-bottom-1 rounded-[14px] border border-[#e8ebef] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,.04)] duration-200">
      <div className="mb-1.5 flex items-center gap-[11px]">
        <span className="flex size-[26px] flex-shrink-0 items-center justify-center rounded-lg bg-[#eef1f4] text-[12.5px] font-extrabold text-[#475467]">B</span>
        <div>
          <div className="text-[15px] font-extrabold tracking-tight">Cargo Details</div>
          <div className="mt-px text-xs text-[#98a2b3]">Drives vehicle compatibility matching</div>
        </div>
      </div>

      <div className="mt-1 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div className="col-span-full">
          <FieldLabel label="Cargo description" aiFilled={!!ai.cargoDesc} />
          <input
            value={form.cargoDesc}
            onChange={(e) => tr.setField("cargoDesc", e.target.value)}
            placeholder="e.g. 20 pallets of packaged FMCG goods"
            className={cn("w-full rounded-[10px] border px-3 py-2.5 text-[13.5px] text-[#14171c] outline-none", fieldStateClass(ai.cargoDesc ? "ai" : "normal"))}
          />
        </div>

        <div className="col-span-full">
          <FieldLabel label="Cargo category" aiFilled={!!ai.categories} />
          <div className="flex flex-wrap gap-[7px]">
            {cargoCategoryList.map((tag) => {
              const active = form.categories.includes(tag)
              const cc = cargoCategoryColor(tag)
              return (
                <button
                  key={tag}
                  onClick={() => tr.toggleCategory(tag)}
                  className="inline-flex items-center gap-[5px] rounded-full border px-3 py-[7px] text-[12.5px] font-bold"
                  style={{
                    borderColor: active ? cc.color : "#d5dae1",
                    background: active ? cc.bg : "#fff",
                    color: active ? cc.color : "#667085",
                  }}
                >
                  {active && <Check className="size-3" strokeWidth={3} />}
                  {tag}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <FieldLabel label="Weight" aiFilled={!!ai.weight} />
          <div className="flex gap-2">
            <input
              type="number"
              value={form.weight}
              onChange={(e) => tr.setField("weight", e.target.value)}
              placeholder="0"
              className={cn("w-full rounded-[10px] border px-3 py-2.5 text-[13.5px] text-[#14171c] outline-none", fieldStateClass(ai.weight ? "ai" : "normal"))}
            />
            <div className="flex flex-shrink-0 gap-0.5 rounded-[9px] bg-[#eef1f4] p-[3px]">
              <button onClick={() => tr.setWeightUnit("kg")} className={unitBtn(form.weightUnit === "kg")}>
                kg
              </button>
              <button onClick={() => tr.setWeightUnit("tons")} className={unitBtn(form.weightUnit === "tons")}>
                tons
              </button>
            </div>
          </div>
        </div>

        <div>
          <FieldLabel label="Volume" optional needsVerify={!!verify.volume} />
          <div className="flex gap-2">
            <input
              type="number"
              value={form.volume}
              onChange={(e) => tr.setField("volume", e.target.value)}
              placeholder="0"
              className={cn("w-full rounded-[10px] border px-3 py-2.5 text-[13.5px] text-[#14171c] outline-none", fieldStateClass(verify.volume ? "verify" : "normal"))}
            />
            <div className="flex flex-shrink-0 gap-0.5 rounded-[9px] bg-[#eef1f4] p-[3px]">
              <button onClick={() => tr.setVolumeUnit("cbm")} className={unitBtn(form.volumeUnit === "cbm")}>
                m³
              </button>
              <button onClick={() => tr.setVolumeUnit("ft")} className={unitBtn(form.volumeUnit === "ft")}>
                ft³
              </button>
            </div>
          </div>
        </div>

        <div className="col-span-full">
          <FieldLabel label="Special handling notes" optional />
          <textarea
            value={form.specialNotes}
            onChange={(e) => tr.setField("specialNotes", e.target.value)}
            placeholder="e.g. keep upright, temperature-sensitive, requires tail lift…"
            className="min-h-16 w-full rounded-[10px] border border-[#d5dae1] bg-white px-3 py-2.5 text-[13.5px] leading-normal text-[#14171c] outline-none"
          />
        </div>
      </div>
    </div>
  )
}
