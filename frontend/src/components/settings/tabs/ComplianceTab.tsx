import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { SettingsSaveBar } from "@/components/settings/SettingsSaveBar"
import type { UseComplianceTab } from "@/hooks/useComplianceTab"

const inputClass = (hasError = false) =>
  cn("w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none", hasError ? "border-[var(--status-red-dot)] bg-[var(--status-red-bg)]" : "border-[var(--border-default)] bg-[var(--surface-card)]")

export function ComplianceTab({ tab }: { tab: UseComplianceTab }) {
  const { t } = useTranslation("settings")
  const { t: tCommon } = useTranslation("common")
  if (tab.loading || !tab.form) return <div className="text-[13px] text-[var(--text-subtle)]">{tCommon("loading")}</div>
  const { form, errors, setField } = tab

  return (
    <div className="flex flex-col gap-7">
      <div>
        <h2 className="m-0 mb-1 text-[15px] font-bold text-[var(--text-heading)]">{t("Compliance & Thresholds")}</h2>
        <p className="m-0 text-[13px] text-[var(--text-muted)]">
          {t("Single source of truth for Vehicle Master, Driver Master, the schedule Gantts and the Matching Engine's hard constraints.")}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 min-[560px]:grid-cols-2">
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t('Flag as "Expiring Soon" if within (days)')}</label>
          <input type="number" min={1} value={form.documentExpiryWarningDays} onChange={(e) => setField("documentExpiryWarningDays", Number(e.target.value))} className={inputClass(!!errors.documentExpiryWarningDays)} />
          {errors.documentExpiryWarningDays && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.documentExpiryWarningDays}</div>}
          <p className="m-0 mt-1 text-[11.5px] text-[var(--text-subtle)]">{t("Applies to vehicle insurance, permits, fitness and PUC, and driver licenses/certifications.")}</p>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("SLA — flag delayed if ETA exceeds promised window by (minutes)")}</label>
          <input type="number" min={1} value={form.delayedSlaMinutes} onChange={(e) => setField("delayedSlaMinutes", Number(e.target.value))} className={inputClass(!!errors.delayedSlaMinutes)} />
          {errors.delayedSlaMinutes && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.delayedSlaMinutes}</div>}
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Max duty hours per day")}</label>
          <input type="number" min={1} max={24} value={form.maxDutyHoursPerDay} onChange={(e) => setField("maxDutyHoursPerDay", Number(e.target.value))} className={inputClass(!!errors.maxDutyHoursPerDay)} />
          {errors.maxDutyHoursPerDay && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.maxDutyHoursPerDay}</div>}
          <p className="m-0 mt-1 text-[11.5px] text-[var(--text-subtle)]">{t("Drives the Driver Gantt's duty-hour warning highlight and the Matching Engine's duty-hour hard constraint.")}</p>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Max duty hours per week")}</label>
          <input type="number" min={1} value={form.maxDutyHoursPerWeek} onChange={(e) => setField("maxDutyHoursPerWeek", Number(e.target.value))} className={inputClass(!!errors.maxDutyHoursPerWeek)} />
          {errors.maxDutyHoursPerWeek && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.maxDutyHoursPerWeek}</div>}
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Mandatory rest period after a duty block (hours)")}</label>
          <input
            type="number"
            min={0}
            max={24}
            value={form.mandatoryRestHoursAfterDuty}
            onChange={(e) => setField("mandatoryRestHoursAfterDuty", Number(e.target.value))}
            className={inputClass(!!errors.mandatoryRestHoursAfterDuty)}
          />
          {errors.mandatoryRestHoursAfterDuty && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.mandatoryRestHoursAfterDuty}</div>}
        </div>
      </div>

      <SettingsSaveBar dirty={tab.dirty} saving={tab.saving} onSave={tab.save} onCancel={tab.cancel} />
    </div>
  )
}
