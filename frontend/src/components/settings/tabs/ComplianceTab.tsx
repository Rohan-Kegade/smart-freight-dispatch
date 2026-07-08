import { cn } from "@/lib/utils"
import { SettingsSaveBar } from "@/components/settings/SettingsSaveBar"
import type { UseComplianceTab } from "@/hooks/useComplianceTab"

const inputClass = (hasError = false) =>
  cn("w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[#14171c] outline-none", hasError ? "border-[#e6a3a3] bg-[#fffafa]" : "border-[#d5dae1] bg-white")

export function ComplianceTab({ tab }: { tab: UseComplianceTab }) {
  if (tab.loading || !tab.form) return <div className="text-[13px] text-[#98a2b3]">Loading…</div>
  const { form, errors, setField } = tab

  return (
    <div className="flex flex-col gap-7">
      <div>
        <h2 className="m-0 mb-1 text-[15px] font-bold text-[#0f172a]">Compliance & Thresholds</h2>
        <p className="m-0 text-[13px] text-[#64748b]">
          Single source of truth for Vehicle Master, Driver Master, the schedule Gantts and the Matching Engine's hard constraints.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 min-[560px]:grid-cols-2">
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Flag as "Expiring Soon" if within (days)</label>
          <input type="number" min={1} value={form.documentExpiryWarningDays} onChange={(e) => setField("documentExpiryWarningDays", Number(e.target.value))} className={inputClass(!!errors.documentExpiryWarningDays)} />
          {errors.documentExpiryWarningDays && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.documentExpiryWarningDays}</div>}
          <p className="m-0 mt-1 text-[11.5px] text-[#98a2b3]">Applies to vehicle insurance, permits, fitness and PUC, and driver licenses/certifications.</p>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">SLA — flag delayed if ETA exceeds promised window by (minutes)</label>
          <input type="number" min={1} value={form.delayedSlaMinutes} onChange={(e) => setField("delayedSlaMinutes", Number(e.target.value))} className={inputClass(!!errors.delayedSlaMinutes)} />
          {errors.delayedSlaMinutes && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.delayedSlaMinutes}</div>}
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Max duty hours per day</label>
          <input type="number" min={1} max={24} value={form.maxDutyHoursPerDay} onChange={(e) => setField("maxDutyHoursPerDay", Number(e.target.value))} className={inputClass(!!errors.maxDutyHoursPerDay)} />
          {errors.maxDutyHoursPerDay && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.maxDutyHoursPerDay}</div>}
          <p className="m-0 mt-1 text-[11.5px] text-[#98a2b3]">Drives the Driver Gantt's duty-hour warning highlight and the Matching Engine's duty-hour hard constraint.</p>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Max duty hours per week</label>
          <input type="number" min={1} value={form.maxDutyHoursPerWeek} onChange={(e) => setField("maxDutyHoursPerWeek", Number(e.target.value))} className={inputClass(!!errors.maxDutyHoursPerWeek)} />
          {errors.maxDutyHoursPerWeek && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.maxDutyHoursPerWeek}</div>}
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Mandatory rest period after a duty block (hours)</label>
          <input
            type="number"
            min={0}
            max={24}
            value={form.mandatoryRestHoursAfterDuty}
            onChange={(e) => setField("mandatoryRestHoursAfterDuty", Number(e.target.value))}
            className={inputClass(!!errors.mandatoryRestHoursAfterDuty)}
          />
          {errors.mandatoryRestHoursAfterDuty && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.mandatoryRestHoursAfterDuty}</div>}
        </div>
      </div>

      <SettingsSaveBar dirty={tab.dirty} saving={tab.saving} onSave={tab.save} onCancel={tab.cancel} />
    </div>
  )
}
