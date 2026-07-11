import { Check, Upload } from "lucide-react"
import { useTranslation } from "react-i18next"
import { ToggleSwitch } from "@/components/vehicle-master/ToggleSwitch"
import { cn } from "@/lib/utils"
import { authorityOptions, certDefs, classOptionsAll } from "@/lib/mock-data/drivers"
import { compliancePillForDate } from "@/lib/driver-utils"
import type { FormErrors } from "@/hooks/useDriverMaster"
import type { DriverForm, LicenseClass } from "@/types/driver"

interface LicenseCertsTabProps {
  form: DriverForm
  errors: FormErrors
  setFormField: <K extends keyof DriverForm>(key: K, value: DriverForm[K]) => void
  toggleClass: (tag: LicenseClass) => void
  toggleCert: (key: "hazmatExpiry" | "refrigeratedExpiry" | "oversizedExpiry" | "defensiveExpiry") => void
  onUpload: (label: string) => void
}

const inputClass = (hasError: boolean, forUpload: boolean) =>
  cn(
    "rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none",
    forUpload ? "flex-[1_1_190px]" : "w-full flex-1",
    hasError ? "border-[var(--status-red-dot)] bg-[var(--status-red-bg)]" : "border-[var(--border-default)] bg-[var(--surface-card)]"
  )

export function LicenseCertsTab({ form, errors, setFormField, toggleClass, toggleCert, onUpload }: LicenseCertsTabProps) {
  const { t } = useTranslation("drivers")
  const licensePill = compliancePillForDate(form.licenseExpiry)
  const uploadBtnClass =
    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-[9px] border border-dashed border-[var(--border-default)] bg-[var(--surface-sidebar)] px-3 py-[9px] text-xs font-semibold text-[var(--text-muted)] hover:border-[var(--border-default)] hover:bg-[var(--surface-page)]"

  return (
    <>
      <div className="mb-2.5 text-xs font-bold tracking-[.05em] text-[var(--text-body)] uppercase">
        {t("License Classes")}{" "}
        <span className="text-[13px] font-medium tracking-normal text-[var(--text-subtle)] normal-case">{t("— used by matching engine")}</span>
      </div>
      <div className="mb-[22px] flex flex-wrap gap-[7px]">
        {classOptionsAll.map((tag) => {
          const active = form.classes.includes(tag)
          return (
            <button
              key={tag}
              onClick={() => toggleClass(tag)}
              className={cn(
                "inline-flex items-center gap-[5px] rounded-full border px-[11px] py-[7px] text-[12.5px] font-semibold",
                active ? "border-[var(--status-blue-dot)] bg-[var(--status-blue-bg)] text-[var(--status-blue-fg)]" : "border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-body)]"
              )}
            >
              {active && <Check className="size-[13px]" strokeWidth={3} />}
              {t(tag)}
            </button>
          )
        })}
      </div>
      {errors.classes && <div className="-mt-[14px] mb-[18px] text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.classes}</div>}

      <div className="flex flex-col gap-3.5">
        <div className="rounded-[11px] border border-[var(--border-subtle)] px-3.5 py-[13px]">
          <label className="mb-[9px] block text-[12.5px] font-bold text-[var(--text-body)]">{t("Driving License Number")}</label>
          <input
            value={form.licenseNo}
            onChange={(e) => setFormField("licenseNo", e.target.value)}
            placeholder="MH01 2018xxxxxxx"
            className={inputClass(false, false)}
          />
        </div>

        <div className="rounded-[11px] border border-[var(--border-subtle)] px-3.5 py-[13px]">
          <label className="mb-[9px] block text-[12.5px] font-bold text-[var(--text-body)]">{t("Issuing Authority")}</label>
          <select
            value={form.authority}
            onChange={(e) => setFormField("authority", e.target.value)}
            className={cn(inputClass(false, false), "appearance-none")}
          >
            {authorityOptions.map((o) => (
              <option key={o.v} value={o.v}>
                {o.l}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-[11px] border border-[var(--border-subtle)] px-3.5 py-[13px]">
          <div className="mb-[9px] flex items-center justify-between gap-2.5">
            <label className="text-[12.5px] font-bold text-[var(--text-body)]">{t("License Expiry *")}</label>
            {licensePill && (
              <span className="rounded-md px-2 py-0.5 text-[10.5px] font-bold" style={{ background: licensePill.bg, color: licensePill.color }}>
                {t(licensePill.label)}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-start gap-2">
            <input
              type="date"
              value={form.licenseExpiry}
              onChange={(e) => setFormField("licenseExpiry", e.target.value)}
              className={inputClass(!!errors.licenseExpiry, true)}
            />
            <button onClick={() => onUpload(t("License Expiry"))} className={uploadBtnClass}>
              <Upload className="size-3.5" strokeWidth={1.9} />
              {t("Attach")}
            </button>
          </div>
          {errors.licenseExpiry && <div className="mt-1.5 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.licenseExpiry}</div>}
        </div>
      </div>

      <div className="mt-[22px] mb-2.5 text-xs font-bold tracking-[.05em] text-[var(--text-body)] uppercase">{t("Special Certifications")}</div>
      <div className="flex flex-col gap-2.5">
        {certDefs.map((c) => {
          const active = !!form[c.key]
          const pill = active ? compliancePillForDate(form[c.key]) : null
          return (
            <div
              key={c.key}
              className={cn(
                "flex flex-wrap items-center justify-between gap-3 rounded-[11px] border px-3.5 py-[11px]",
                active ? "border-[var(--border-subtle)] bg-[var(--surface-card)]" : "border-[var(--border-subtle)] bg-[var(--surface-page)]"
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <ToggleSwitch on={active} onToggle={() => toggleCert(c.key)} />
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[var(--text-heading)]">{t(c.label)}</div>
                  <div className="text-[11px] text-[var(--text-subtle)]">{t(c.desc)}</div>
                </div>
              </div>
              {active && (
                <div className="flex flex-shrink-0 items-center gap-2">
                  <input
                    type="date"
                    value={form[c.key]}
                    onChange={(e) => setFormField(c.key, e.target.value)}
                    className="rounded-lg border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 py-1.5 text-[12.5px] text-[var(--text-heading)] outline-none"
                  />
                  {pill && (
                    <span className="rounded-md px-2 py-0.5 text-[10.5px] font-bold whitespace-nowrap" style={{ background: pill.bg, color: pill.color }}>
                      {t(pill.label)}
                    </span>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}
