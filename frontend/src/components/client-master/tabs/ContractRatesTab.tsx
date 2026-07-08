import { Plus, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { ToggleSwitch } from "@/components/vehicle-master/ToggleSwitch"
import { vehicleTypeLabels } from "@/lib/client-utils"
import type { ClientFormErrors } from "@/lib/client-utils"
import type { ClientForm, RateCardEntry } from "@/types/client"
import type { VehicleType } from "@/types/vehicle"

interface ContractRatesTabProps {
  form: ClientForm
  errors: ClientFormErrors
  setFormField: <K extends keyof ClientForm>(key: K, value: ClientForm[K]) => void
  addRateRow: () => void
  updateRateRow: <K extends keyof RateCardEntry>(id: string, key: K, value: RateCardEntry[K]) => void
  removeRateRow: (id: string) => void
  togglePreferredVehicle: (type: VehicleType) => void
}

const inputClass = "w-full rounded-[9px] border border-[#d5dae1] bg-white px-[11px] py-2.5 text-[13.5px] text-[#14171c] outline-none"
const vehicleTypes: VehicleType[] = ["mini", "flatbed", "reefer", "container", "van"]

export function ContractRatesTab({ form, errors, setFormField, addRateRow, updateRateRow, removeRateRow, togglePreferredVehicle }: ContractRatesTabProps) {
  return (
    <div className="flex flex-col gap-[22px]">
      <div className="flex items-center justify-between gap-3.5 rounded-xl border border-[#eef1f4] bg-[#f8fafc] px-4 py-3.5">
        <div>
          <div className="text-[13.5px] font-bold text-[#14171c]">Contract on file</div>
          <div className="mt-0.5 text-xs text-[#98a2b3]">Turn off if this contracted client doesn't have signed terms yet.</div>
        </div>
        <ToggleSwitch on={form.hasContract} onToggle={() => setFormField("hasContract", !form.hasContract)} />
      </div>

      {form.hasContract && (
        <>
          <div className="grid grid-cols-1 gap-3.5 min-[500px]:grid-cols-3">
            <div>
              <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Contract Start</label>
              <input type="date" value={form.contractStartDate} onChange={(e) => setFormField("contractStartDate", e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Contract End</label>
              <input type="date" value={form.contractEndDate} onChange={(e) => setFormField("contractEndDate", e.target.value)} className={inputClass} />
              {errors.contractDates && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.contractDates}</div>}
            </div>
            <div>
              <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Credit Terms (days)</label>
              <input
                type="number"
                value={form.creditTermsDays}
                onChange={(e) => setFormField("creditTermsDays", e.target.value)}
                placeholder="30"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <div className="mb-2.5 text-xs font-bold tracking-[.05em] text-[#475467] uppercase">Preferred Vehicle Types</div>
            <div className="flex flex-wrap gap-[7px]">
              {vehicleTypes.map((t) => {
                const active = form.preferredVehicleTypes.includes(t)
                return (
                  <button
                    key={t}
                    onClick={() => togglePreferredVehicle(t)}
                    className={cn(
                      "rounded-full border px-[11px] py-[7px] text-[12.5px] font-semibold",
                      active ? "border-[#2563eb] bg-[#e6effd] text-[#1d4ed8]" : "border-[#d5dae1] bg-white text-[#475467]"
                    )}
                  >
                    {vehicleTypeLabels[t]}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <div className="text-xs font-bold tracking-[.05em] text-[#475467] uppercase">Rate Card</div>
              <button onClick={addRateRow} className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#2563eb]">
                <Plus className="size-3.5" strokeWidth={2.4} />
                Add rate
              </button>
            </div>

            {form.rateCard.length === 0 ? (
              <div className="rounded-[11px] border border-dashed border-[#e0e4e9] p-5 text-center text-[12.5px] text-[#98a2b3]">
                No rate card entries yet. Add one per vehicle type / route zone.
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {form.rateCard.map((r) => (
                  <div key={r.id} className="rounded-[11px] border border-[#e8ebef] p-3">
                    <div className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-5">
                      <select
                        value={r.vehicleType}
                        onChange={(e) => updateRateRow(r.id, "vehicleType", e.target.value as VehicleType)}
                        className={cn(inputClass, "appearance-none px-2 py-2 text-xs")}
                      >
                        {vehicleTypes.map((t) => (
                          <option key={t} value={t}>
                            {vehicleTypeLabels[t]}
                          </option>
                        ))}
                      </select>
                      <input
                        value={r.zone}
                        onChange={(e) => updateRateRow(r.id, "zone", e.target.value)}
                        placeholder="Route / zone"
                        className={cn(inputClass, "px-2 py-2 text-xs")}
                      />
                      <input
                        value={r.ratePerKm}
                        onChange={(e) => updateRateRow(r.id, "ratePerKm", e.target.value)}
                        placeholder="₹ / km"
                        className={cn(inputClass, "px-2 py-2 text-xs")}
                      />
                      <input
                        value={r.flatRate}
                        onChange={(e) => updateRateRow(r.id, "flatRate", e.target.value)}
                        placeholder="Flat ₹"
                        className={cn(inputClass, "px-2 py-2 text-xs")}
                      />
                      <div className="flex items-center gap-1.5">
                        <input
                          type="date"
                          value={r.effectiveFrom}
                          onChange={(e) => updateRateRow(r.id, "effectiveFrom", e.target.value)}
                          className={cn(inputClass, "px-2 py-2 text-xs")}
                        />
                        <button
                          onClick={() => removeRateRow(r.id)}
                          className="flex size-8 flex-shrink-0 items-center justify-center rounded-lg text-[#98a2b3] hover:bg-[#fbe9e9] hover:text-[#c0261c]"
                        >
                          <Trash2 className="size-[15px]" strokeWidth={1.9} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
