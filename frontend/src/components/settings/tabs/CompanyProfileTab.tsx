import { Upload } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { SettingsSaveBar } from "@/components/settings/SettingsSaveBar"
import type { UseCompanyProfileTab } from "@/hooks/useCompanyProfileTab"

const inputClass = (hasError = false) =>
  cn("w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none", hasError ? "border-[var(--status-red-dot)] bg-[var(--status-red-bg)]" : "border-[var(--border-default)] bg-[var(--surface-card)]")

const timezones = ["Asia/Kolkata", "Asia/Dubai", "Asia/Singapore", "UTC"]
const currencies = ["INR", "USD", "EUR", "AED"]

export function CompanyProfileTab({ tab }: { tab: UseCompanyProfileTab }) {
  const { t } = useTranslation("settings")
  const { t: tCommon } = useTranslation("common")
  if (tab.loading || !tab.form) return <div className="text-[13px] text-[var(--text-subtle)]">{tCommon("loading")}</div>
  const { form, errors, setField, onLogoFile } = tab

  return (
    <div className="flex flex-col gap-7">
      <div>
        <h2 className="m-0 mb-1 text-[15px] font-bold text-[var(--text-heading)]">{t("Company Profile")}</h2>
        <p className="m-0 text-[13px] text-[var(--text-muted)]">{t("Core identity and contact details used across quotes, notifications and invoices.")}</p>
      </div>

      <div className="grid grid-cols-1 gap-5 min-[560px]:grid-cols-2">
        <div className="col-span-full">
          <label className="mb-[6px] block text-xs font-semibold text-[var(--text-body)]">{t("Company Logo")}</label>
          <div className="flex items-center gap-4">
            <div className="flex size-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--surface-sidebar)]">
              {form.logoUrl ? <img src={form.logoUrl} alt={t("Logo")} className="size-full object-cover" /> : <Upload className="size-5 text-[var(--text-subtle)]" strokeWidth={1.6} />}
            </div>
            <label className="cursor-pointer rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3.5 py-2 text-[12.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]">
              {t("Upload logo")}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) onLogoFile(file)
                }}
              />
            </label>
          </div>
        </div>

        <div className="col-span-full">
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Company Name *")}</label>
          <input value={form.companyName} onChange={(e) => setField("companyName", e.target.value)} className={inputClass(!!errors.companyName)} />
          {errors.companyName && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.companyName}</div>}
        </div>

        <div className="col-span-full">
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Registered Address *")}</label>
          <textarea rows={2} value={form.registeredAddress} onChange={(e) => setField("registeredAddress", e.target.value)} className={cn(inputClass(!!errors.registeredAddress), "resize-vertical")} />
          {errors.registeredAddress && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.registeredAddress}</div>}
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("GSTIN / Tax ID")}</label>
          <input value={form.gstin} onChange={(e) => setField("gstin", e.target.value.toUpperCase())} className={cn(inputClass(!!errors.gstin), "font-mono")} />
          {errors.gstin && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.gstin}</div>}
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Default Currency")}</label>
          <select value={form.defaultCurrency} onChange={(e) => setField("defaultCurrency", e.target.value)} className={cn(inputClass(), "appearance-none")}>
            {currencies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Contact Email *")}</label>
          <input value={form.contactEmail} onChange={(e) => setField("contactEmail", e.target.value)} className={inputClass(!!errors.contactEmail)} />
          {errors.contactEmail && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.contactEmail}</div>}
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Contact Phone *")}</label>
          <input value={form.contactPhone} onChange={(e) => setField("contactPhone", e.target.value)} className={inputClass(!!errors.contactPhone)} />
          {errors.contactPhone && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.contactPhone}</div>}
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Business Hours")}</label>
          <div className="flex items-center gap-2">
            <input type="time" value={form.businessHoursStart} onChange={(e) => setField("businessHoursStart", e.target.value)} className={inputClass()} />
            <span className="text-[12px] text-[var(--text-subtle)]">{t("to")}</span>
            <input type="time" value={form.businessHoursEnd} onChange={(e) => setField("businessHoursEnd", e.target.value)} className={inputClass()} />
          </div>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Operating Timezone")}</label>
          <select value={form.timezone} onChange={(e) => setField("timezone", e.target.value)} className={cn(inputClass(), "appearance-none")}>
            {timezones.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </div>
      </div>

      <SettingsSaveBar dirty={tab.dirty} saving={tab.saving} onSave={tab.save} onCancel={tab.cancel} />
    </div>
  )
}
