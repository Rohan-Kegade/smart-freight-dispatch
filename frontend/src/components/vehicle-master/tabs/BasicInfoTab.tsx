import { Check } from "lucide-react"
import { ToggleSwitch } from "@/components/vehicle-master/ToggleSwitch"
import { cn } from "@/lib/utils"
import { cargoOptionsAll, depotOptions, ownershipOptions, typeOptions } from "@/lib/mock-data/vehicles"
import type { FormErrors } from "@/hooks/useVehicleMaster"
import type { VehicleForm } from "@/types/vehicle"

interface BasicInfoTabProps {
  form: VehicleForm
  errors: FormErrors
  setFormField: <K extends keyof VehicleForm>(key: K, value: VehicleForm[K]) => void
  toggleCargo: (tag: string) => void
  toggleTailLift: () => void
  toggleGps: () => void
}

const inputClass = (hasError: boolean) =>
  cn(
    "w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[#14171c] outline-none",
    hasError ? "border-[#e6a3a3] bg-[#fffafa]" : "border-[#d5dae1] bg-white"
  )

export function BasicInfoTab({ form, errors, setFormField, toggleCargo, toggleTailLift, toggleGps }: BasicInfoTabProps) {
  return (
    <>
      <div className="grid grid-cols-1 gap-3.5 min-[500px]:grid-cols-2">
        <div className="col-span-full">
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Registration Number *</label>
          <input
            value={form.regNo}
            onChange={(e) => setFormField("regNo", e.target.value)}
            placeholder="MH-12-AB-1234"
            className={inputClass(!!errors.regNo)}
          />
          {errors.regNo && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.regNo}</div>}
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Vehicle Type *</label>
          <select
            value={form.type}
            onChange={(e) => setFormField("type", e.target.value as VehicleForm["type"])}
            className={cn(inputClass(!!errors.type), "appearance-none")}
          >
            {typeOptions.map((o) => (
              <option key={o.v} value={o.v}>
                {o.l}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Ownership</label>
          <select
            value={form.ownership}
            onChange={(e) => setFormField("ownership", e.target.value as VehicleForm["ownership"])}
            className={cn(inputClass(false), "appearance-none")}
          >
            {ownershipOptions.map((o) => (
              <option key={o.v} value={o.v}>
                {o.l}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Make</label>
          <input value={form.make} onChange={(e) => setFormField("make", e.target.value)} placeholder="Tata" className={inputClass(false)} />
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Model</label>
          <input
            value={form.model}
            onChange={(e) => setFormField("model", e.target.value)}
            placeholder="LPT 3118"
            className={inputClass(false)}
          />
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Year</label>
          <input
            type="number"
            value={form.year}
            onChange={(e) => setFormField("year", e.target.value)}
            placeholder="2022"
            className={inputClass(!!errors.year)}
          />
          {errors.year && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.year}</div>}
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Base Depot</label>
          <select
            value={form.location}
            onChange={(e) => setFormField("location", e.target.value)}
            className={cn(inputClass(false), "appearance-none")}
          >
            {depotOptions.map((o) => (
              <option key={o.v} value={o.v}>
                {o.l}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Max Weight (tons) *</label>
          <input
            type="number"
            value={form.maxWeight}
            onChange={(e) => setFormField("maxWeight", e.target.value)}
            placeholder="18"
            className={inputClass(!!errors.maxWeight)}
          />
          {errors.maxWeight && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.maxWeight}</div>}
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Max Volume (cbm)</label>
          <input
            type="number"
            value={form.maxVolume}
            onChange={(e) => setFormField("maxVolume", e.target.value)}
            placeholder="42"
            className={inputClass(!!errors.maxVolume)}
          />
          {errors.maxVolume && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.maxVolume}</div>}
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Cargo L (m)</label>
          <input type="number" value={form.l} onChange={(e) => setFormField("l", e.target.value)} placeholder="6.1" className={inputClass(false)} />
        </div>
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Cargo W (m)</label>
          <input type="number" value={form.w} onChange={(e) => setFormField("w", e.target.value)} placeholder="2.4" className={inputClass(false)} />
        </div>
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Cargo H (m)</label>
          <input type="number" value={form.h} onChange={(e) => setFormField("h", e.target.value)} placeholder="2.6" className={inputClass(false)} />
        </div>
      </div>

      <div className="mt-[22px]">
        <div className="mb-2.5 text-xs font-bold tracking-[.05em] text-[#475467] uppercase">
          Cargo Compatibility{" "}
          <span className="text-[13px] font-medium tracking-normal text-[#98a2b3] normal-case">
            — used by matching engine
          </span>
        </div>
        <div className="flex flex-wrap gap-[7px]">
          {cargoOptionsAll.map((tag) => {
            const active = form.cargo.includes(tag)
            return (
              <button
                key={tag}
                onClick={() => toggleCargo(tag)}
                className={cn(
                  "inline-flex items-center gap-[5px] rounded-full border px-[11px] py-[7px] text-[12.5px] font-semibold",
                  active ? "border-[#2563eb] bg-[#e6effd] text-[#1d4ed8]" : "border-[#d5dae1] bg-white text-[#475467]"
                )}
              >
                {active && <Check className="size-[13px]" strokeWidth={3} />}
                {tag}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-[22px]">
        <div className="mb-3 text-xs font-bold tracking-[.05em] text-[#475467] uppercase">Special Equipment</div>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[13.5px] text-[#344054]">Tail lift fitted</span>
            <ToggleSwitch on={form.tailLift} onToggle={toggleTailLift} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[13.5px] text-[#344054]">GPS tracker fitted</span>
            <ToggleSwitch on={form.gps} onToggle={toggleGps} />
          </div>
          {form.type === "reefer" && (
            <div>
              <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Temperature control range</label>
              <input
                value={form.tempRange}
                onChange={(e) => setFormField("tempRange", e.target.value)}
                placeholder="e.g. −18°C to +4°C"
                className={inputClass(false)}
              />
            </div>
          )}
        </div>
      </div>
    </>
  )
}
