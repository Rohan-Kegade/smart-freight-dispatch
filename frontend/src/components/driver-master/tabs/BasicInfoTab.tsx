import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { employmentOptions, depotOptions, statusOptions } from "@/lib/mock-data/drivers"
import type { FormErrors } from "@/hooks/useDriverMaster"
import type { DriverForm } from "@/types/driver"

interface BasicInfoTabProps {
  form: DriverForm
  errors: FormErrors
  setFormField: <K extends keyof DriverForm>(key: K, value: DriverForm[K]) => void
}

const inputClass = (hasError: boolean) =>
  cn(
    "w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none",
    hasError ? "border-[var(--status-red-dot)] bg-[var(--status-red-bg)]" : "border-[var(--border-default)] bg-[var(--surface-card)]"
  )

export function BasicInfoTab({ form, errors, setFormField }: BasicInfoTabProps) {
  const { t } = useTranslation("drivers")
  const { t: tc } = useTranslation("common")
  return (
    <div className="grid grid-cols-1 gap-3.5 min-[500px]:grid-cols-2">
      <div className="col-span-full">
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Full Name *")}</label>
        <input
          value={form.name}
          onChange={(e) => setFormField("name", e.target.value)}
          placeholder="Ramesh Kumar"
          className={inputClass(!!errors.name)}
        />
        {errors.name && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.name}</div>}
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Employee ID *")}</label>
        <input
          value={form.empId}
          onChange={(e) => setFormField("empId", e.target.value)}
          placeholder="DRV-1001"
          className={inputClass(!!errors.empId)}
        />
        {errors.empId && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.empId}</div>}
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Phone *")}</label>
        <input
          value={form.phone}
          onChange={(e) => setFormField("phone", e.target.value)}
          placeholder="+91 90000 00000"
          className={inputClass(!!errors.phone)}
        />
        {errors.phone && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.phone}</div>}
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{tc("status")}</label>
        <select
          value={form.status}
          onChange={(e) => setFormField("status", e.target.value as DriverForm["status"])}
          className={cn(inputClass(false), "appearance-none")}
        >
          {statusOptions.map((o) => (
            <option key={o.v} value={o.v}>
              {t(o.l)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Employment Type")}</label>
        <select
          value={form.employmentType}
          onChange={(e) => setFormField("employmentType", e.target.value as DriverForm["employmentType"])}
          className={cn(inputClass(false), "appearance-none")}
        >
          {employmentOptions.map((o) => (
            <option key={o.v} value={o.v}>
              {t(o.l)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Base Depot *")}</label>
        <select
          value={form.depot}
          onChange={(e) => setFormField("depot", e.target.value)}
          className={cn(inputClass(!!errors.depot), "appearance-none")}
        >
          {depotOptions.map((o) => (
            <option key={o.v} value={o.v}>
              {o.l}
            </option>
          ))}
        </select>
        {errors.depot && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.depot}</div>}
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Date of Joining")}</label>
        <input type="date" value={form.doj} onChange={(e) => setFormField("doj", e.target.value)} className={inputClass(false)} />
      </div>

      <div className="col-span-full">
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Emergency Contact")}</label>
        <input
          value={form.emergency}
          onChange={(e) => setFormField("emergency", e.target.value)}
          placeholder={t("Name · phone")}
          className={inputClass(false)}
        />
      </div>

      <div className="col-span-full">
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Address")}</label>
        <input
          value={form.address}
          onChange={(e) => setFormField("address", e.target.value)}
          placeholder={t("Street, area, city")}
          className={inputClass(false)}
        />
      </div>
    </div>
  )
}
