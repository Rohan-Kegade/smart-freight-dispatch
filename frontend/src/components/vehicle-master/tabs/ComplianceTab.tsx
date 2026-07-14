import { Upload } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { permitOptions } from "@/lib/mock-data/vehicles"
import { compliancePillForDate } from "@/lib/vehicle-utils"
import type { FormErrors } from "@/hooks/useVehicleMaster"
import type { VehicleForm } from "@/types/vehicle"

interface ComplianceTabProps {
  form: VehicleForm
  errors: FormErrors
  isAdd: boolean
  setFormField: <K extends keyof VehicleForm>(key: K, value: VehicleForm[K]) => void
  onUpload: (label: string) => void
}

const inputClass = (hasError: boolean, forUpload: boolean) =>
  cn(
    "rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none",
    forUpload ? "flex-[1_1_190px]" : "w-full flex-1",
    hasError ? "border-[var(--status-red-dot)] bg-[var(--status-red-bg)]" : "border-[var(--border-default)] bg-[var(--surface-card)]"
  )

interface FieldBoxProps {
  label: string
  pillIso?: string
  error?: string
  children: React.ReactNode
}

function FieldBox({ label, pillIso, error, children }: FieldBoxProps) {
  const { t } = useTranslation("fleet")
  const pill = pillIso ? compliancePillForDate(pillIso) : null
  return (
    <div className="rounded-[11px] border border-[var(--border-subtle)] px-3.5 py-[13px]">
      <div className="mb-[9px] flex items-center justify-between gap-2.5">
        <label className="text-[12.5px] font-bold text-[var(--text-body)]">{label}</label>
        {pill && (
          <span className="rounded-md px-2 py-0.5 text-[10.5px] font-bold" style={{ background: pill.bg, color: pill.color }}>
            {t(pill.label)}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-start gap-2">{children}</div>
      {error && <div className="mt-1.5 text-[11px] font-semibold text-[var(--status-red-fg)]">{error}</div>}
    </div>
  )
}

export function ComplianceTab({ form, errors, isAdd, setFormField, onUpload }: ComplianceTabProps) {
  const { t } = useTranslation("fleet")
  const uploadBtnClass =
    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-[9px] border border-dashed border-[var(--border-default)] bg-[var(--surface-sidebar)] px-3 py-[9px] text-xs font-semibold text-[var(--text-muted)] hover:border-[var(--border-default)] hover:bg-[var(--surface-page)]"

  return (
    <div className="flex flex-col gap-3.5">
      <FieldBox label={t(isAdd ? "Registration Certificate (RC) Expiry *" : "Registration Certificate (RC) Expiry")} pillIso={form.rcExpiry} error={errors.rcExpiry}>
        <input
          type="date"
          value={form.rcExpiry}
          onChange={(e) => setFormField("rcExpiry", e.target.value)}
          className={inputClass(!!errors.rcExpiry, true)}
        />
        <button onClick={() => onUpload(t("Registration Certificate (RC) Expiry"))} className={uploadBtnClass}>
          <Upload className="size-3.5" strokeWidth={1.9} />
          {t("Attach")}
        </button>
      </FieldBox>

      <FieldBox label={t("Insurance Policy Number")}>
        <input
          value={form.insPolicy}
          onChange={(e) => setFormField("insPolicy", e.target.value)}
          placeholder="IN-0000"
          className={inputClass(false, false)}
        />
      </FieldBox>

      <FieldBox label={t("Insurance Expiry *")} pillIso={form.insExpiry} error={errors.insExpiry}>
        <input
          type="date"
          value={form.insExpiry}
          onChange={(e) => setFormField("insExpiry", e.target.value)}
          className={inputClass(!!errors.insExpiry, true)}
        />
        <button onClick={() => onUpload(t("Insurance Expiry"))} className={uploadBtnClass}>
          <Upload className="size-3.5" strokeWidth={1.9} />
          {t("Attach")}
        </button>
      </FieldBox>

      <FieldBox label={t(isAdd ? "Fitness Certificate Expiry *" : "Fitness Certificate Expiry")} pillIso={form.fitnessExpiry} error={errors.fitnessExpiry}>
        <input
          type="date"
          value={form.fitnessExpiry}
          onChange={(e) => setFormField("fitnessExpiry", e.target.value)}
          className={inputClass(!!errors.fitnessExpiry, true)}
        />
        <button onClick={() => onUpload(t("Fitness Certificate Expiry"))} className={uploadBtnClass}>
          <Upload className="size-3.5" strokeWidth={1.9} />
          {t("Attach")}
        </button>
      </FieldBox>

      <FieldBox label={t("Permit Type")}>
        <select
          value={form.permitType}
          onChange={(e) => setFormField("permitType", e.target.value as VehicleForm["permitType"])}
          className={cn(inputClass(false, false), "appearance-none")}
        >
          {permitOptions.map((o) => (
            <option key={o.v} value={o.v}>
              {o.l}
            </option>
          ))}
        </select>
      </FieldBox>

      <FieldBox label={t(isAdd ? "Permit Expiry *" : "Permit Expiry")} pillIso={form.permitExpiry} error={errors.permitExpiry}>
        <input
          type="date"
          value={form.permitExpiry}
          onChange={(e) => setFormField("permitExpiry", e.target.value)}
          className={inputClass(!!errors.permitExpiry, true)}
        />
        <button onClick={() => onUpload(t("Permit Expiry"))} className={uploadBtnClass}>
          <Upload className="size-3.5" strokeWidth={1.9} />
          {t("Attach")}
        </button>
      </FieldBox>

      <FieldBox label={t(isAdd ? "PUC (Pollution) Expiry *" : "PUC (Pollution) Expiry")} pillIso={form.pucExpiry} error={errors.pucExpiry}>
        <input
          type="date"
          value={form.pucExpiry}
          onChange={(e) => setFormField("pucExpiry", e.target.value)}
          className={inputClass(!!errors.pucExpiry, true)}
        />
        <button onClick={() => onUpload(t("PUC (Pollution) Expiry"))} className={uploadBtnClass}>
          <Upload className="size-3.5" strokeWidth={1.9} />
          {t("Attach")}
        </button>
      </FieldBox>
    </div>
  )
}
