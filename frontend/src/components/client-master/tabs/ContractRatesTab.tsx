import { Plus, Trash2 } from "lucide-react"
import { useTranslation } from "react-i18next"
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

const inputClass = "w-full rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none"
const vehicleTypes: VehicleType[] = ["mini", "flatbed", "reefer", "container", "van"]

export function ContractRatesTab({ form, errors, setFormField, addRateRow, updateRateRow, removeRateRow, togglePreferredVehicle }: ContractRatesTabProps) {
  const { t } = useTranslation("clients")
  return (
    <div className="flex flex-col gap-[22px]">
      <div className="flex items-center justify-between gap-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] px-4 py-3.5">
        <div>
          <div className="text-[13.5px] font-bold text-[var(--text-heading)]">{t("Contract on file")}</div>
          <div className="mt-0.5 text-xs text-[var(--text-subtle)]">{t("Turn off if this contracted client doesn't have signed terms yet.")}</div>
        </div>
        <ToggleSwitch on={form.hasContract} onToggle={() => setFormField("hasContract", !form.hasContract)} />
      </div>

      {form.hasContract && (
        <>
          <div className="grid grid-cols-1 gap-3.5 min-[500px]:grid-cols-3">
            <div>
              <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Contract Start")}</label>
              <input type="date" value={form.contractStartDate} onChange={(e) => setFormField("contractStartDate", e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Contract End")}</label>
              <input type="date" value={form.contractEndDate} onChange={(e) => setFormField("contractEndDate", e.target.value)} className={inputClass} />
              {errors.contractDates && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.contractDates}</div>}
            </div>
            <div>
              <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Credit Terms (days)")}</label>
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
            <div className="mb-2.5 text-xs font-bold tracking-[.05em] text-[var(--text-body)] uppercase">{t("Preferred Vehicle Types")}</div>
            <div className="flex flex-wrap gap-[7px]">
              {vehicleTypes.map((vt) => {
                const active = form.preferredVehicleTypes.includes(vt)
                return (
                  <button
                    key={vt}
                    onClick={() => togglePreferredVehicle(vt)}
                    className={cn(
                      "rounded-full border px-[11px] py-[7px] text-[12.5px] font-semibold",
                      active ? "border-[var(--status-blue-dot)] bg-[var(--status-blue-bg)] text-[var(--status-blue-fg)]" : "border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-body)]"
                    )}
                  >
                    {t(vehicleTypeLabels[vt])}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <div className="text-xs font-bold tracking-[.05em] text-[var(--text-body)] uppercase">{t("Rate Card")}</div>
              <button onClick={addRateRow} className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[var(--status-blue-dot)]">
                <Plus className="size-3.5" strokeWidth={2.4} />
                {t("Add rate")}
              </button>
            </div>

            {form.rateCard.length === 0 ? (
              <div className="rounded-[11px] border border-dashed border-[var(--border-subtle)] p-5 text-center text-[12.5px] text-[var(--text-subtle)]">
                {t("No rate card entries yet. Add one per vehicle type / route zone.")}
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {form.rateCard.map((r) => (
                  <div key={r.id} className="rounded-[11px] border border-[var(--border-subtle)] p-3">
                    <div className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-5">
                      <select
                        value={r.vehicleType}
                        onChange={(e) => updateRateRow(r.id, "vehicleType", e.target.value as VehicleType)}
                        className={cn(inputClass, "appearance-none px-2 py-2 text-xs")}
                      >
                        {vehicleTypes.map((vt) => (
                          <option key={vt} value={vt}>
                            {t(vehicleTypeLabels[vt])}
                          </option>
                        ))}
                      </select>
                      <input
                        value={r.zone}
                        onChange={(e) => updateRateRow(r.id, "zone", e.target.value)}
                        placeholder={t("Route / zone")}
                        className={cn(inputClass, "px-2 py-2 text-xs")}
                      />
                      <input
                        value={r.ratePerKm}
                        onChange={(e) => updateRateRow(r.id, "ratePerKm", e.target.value)}
                        placeholder={t("₹ / km")}
                        className={cn(inputClass, "px-2 py-2 text-xs")}
                      />
                      <input
                        value={r.flatRate}
                        onChange={(e) => updateRateRow(r.id, "flatRate", e.target.value)}
                        placeholder={t("Flat ₹")}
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
                          className="flex size-8 flex-shrink-0 items-center justify-center rounded-lg text-[var(--text-subtle)] hover:bg-[var(--status-red-bg)] hover:text-[var(--status-red-fg)]"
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
