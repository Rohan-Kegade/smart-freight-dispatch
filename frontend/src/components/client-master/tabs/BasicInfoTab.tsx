import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import type { ClientFormErrors } from "@/lib/client-utils"
import type { ClientForm } from "@/types/client"

interface BasicInfoTabProps {
  form: ClientForm
  errors: ClientFormErrors
  setFormField: <K extends keyof ClientForm>(key: K, value: ClientForm[K]) => void
}

const inputClass = (hasError: boolean) =>
  cn("w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none", hasError ? "border-[var(--status-red-dot)] bg-[var(--status-red-bg)]" : "border-[var(--border-default)] bg-[var(--surface-card)]")

export function BasicInfoTab({ form, errors, setFormField }: BasicInfoTabProps) {
  const { t } = useTranslation("clients")
  return (
    <div className="grid grid-cols-1 gap-3.5 min-[500px]:grid-cols-2">
      <div className="col-span-full">
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Company Name *")}</label>
        <input
          value={form.companyName}
          onChange={(e) => setFormField("companyName", e.target.value)}
          placeholder={t("Acme Logistics Pvt Ltd")}
          className={inputClass(!!errors.companyName)}
        />
        {errors.companyName && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.companyName}</div>}
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Client Type")}</label>
        <select
          value={form.clientType}
          onChange={(e) => setFormField("clientType", e.target.value as ClientForm["clientType"])}
          className={cn(inputClass(false), "appearance-none")}
        >
          <option value="contracted">{t("Contracted")}</option>
          <option value="adhoc">{t("Walk-in / Ad-hoc")}</option>
        </select>
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Status")}</label>
        <select
          value={form.status}
          onChange={(e) => setFormField("status", e.target.value as ClientForm["status"])}
          className={cn(inputClass(false), "appearance-none")}
        >
          <option value="active">{t("Active")}</option>
          <option value="inactive">{t("Inactive")}</option>
        </select>
      </div>

      <div className="col-span-full">
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Billing Address *")}</label>
        <input
          value={form.billingAddress}
          onChange={(e) => setFormField("billingAddress", e.target.value)}
          placeholder={t("Registered / billing address")}
          className={inputClass(!!errors.billingAddress)}
        />
        {errors.billingAddress && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.billingAddress}</div>}
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("GSTIN / Tax ID")}</label>
        <input
          value={form.gstin}
          onChange={(e) => setFormField("gstin", e.target.value.toUpperCase())}
          placeholder="27AABCU9603R1ZM"
          className={cn(inputClass(!!errors.gstin), "font-mono uppercase")}
          maxLength={15}
        />
        {errors.gstin && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.gstin}</div>}
      </div>

      <div className="col-span-full">
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Internal Notes")}</label>
        <textarea
          value={form.notes}
          onChange={(e) => setFormField("notes", e.target.value)}
          placeholder={t("Dispatcher notes — handling instructions, preferences, escalation contacts…")}
          rows={4}
          className={cn(inputClass(false), "resize-vertical")}
        />
      </div>
    </div>
  )
}
