import { Upload } from "lucide-react"
import { cn } from "@/lib/utils"
import { permitOptions } from "@/lib/mock-data/vehicles"
import { compliancePillForDate } from "@/lib/vehicle-utils"
import type { FormErrors } from "@/hooks/useVehicleMaster"
import type { VehicleForm } from "@/types/vehicle"

interface ComplianceTabProps {
  form: VehicleForm
  errors: FormErrors
  setFormField: <K extends keyof VehicleForm>(key: K, value: VehicleForm[K]) => void
  onUpload: (label: string) => void
}

const inputClass = (hasError: boolean, forUpload: boolean) =>
  cn(
    "rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[#14171c] outline-none",
    forUpload ? "flex-[1_1_190px]" : "w-full flex-1",
    hasError ? "border-[#e6a3a3] bg-[#fffafa]" : "border-[#d5dae1] bg-white"
  )

interface FieldBoxProps {
  label: string
  pillIso?: string
  error?: string
  children: React.ReactNode
}

function FieldBox({ label, pillIso, error, children }: FieldBoxProps) {
  const pill = pillIso ? compliancePillForDate(pillIso) : null
  return (
    <div className="rounded-[11px] border border-[#e8ebef] px-3.5 py-[13px]">
      <div className="mb-[9px] flex items-center justify-between gap-2.5">
        <label className="text-[12.5px] font-bold text-[#344054]">{label}</label>
        {pill && (
          <span className="rounded-md px-2 py-0.5 text-[10.5px] font-bold" style={{ background: pill.bg, color: pill.color }}>
            {pill.label}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-start gap-2">{children}</div>
      {error && <div className="mt-1.5 text-[11px] font-semibold text-[#c0261c]">{error}</div>}
    </div>
  )
}

export function ComplianceTab({ form, errors, setFormField, onUpload }: ComplianceTabProps) {
  const uploadBtnClass =
    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-[9px] border border-dashed border-[#c9d0d9] bg-[#f8fafc] px-3 py-[9px] text-xs font-semibold text-[#667085] hover:border-[#aab4c2] hover:bg-[#eef2f7]"

  return (
    <div className="flex flex-col gap-3.5">
      <FieldBox label="Registration Certificate (RC) Expiry" pillIso={form.rcExpiry}>
        <input
          type="date"
          value={form.rcExpiry}
          onChange={(e) => setFormField("rcExpiry", e.target.value)}
          className={inputClass(false, true)}
        />
        <button onClick={() => onUpload("Registration Certificate (RC) Expiry")} className={uploadBtnClass}>
          <Upload className="size-3.5" strokeWidth={1.9} />
          Attach
        </button>
      </FieldBox>

      <FieldBox label="Insurance Policy Number">
        <input
          value={form.insPolicy}
          onChange={(e) => setFormField("insPolicy", e.target.value)}
          placeholder="IN-0000"
          className={inputClass(false, false)}
        />
      </FieldBox>

      <FieldBox label="Insurance Expiry *" pillIso={form.insExpiry} error={errors.insExpiry}>
        <input
          type="date"
          value={form.insExpiry}
          onChange={(e) => setFormField("insExpiry", e.target.value)}
          className={inputClass(!!errors.insExpiry, true)}
        />
        <button onClick={() => onUpload("Insurance Expiry")} className={uploadBtnClass}>
          <Upload className="size-3.5" strokeWidth={1.9} />
          Attach
        </button>
      </FieldBox>

      <FieldBox label="Fitness Certificate Expiry" pillIso={form.fitnessExpiry}>
        <input
          type="date"
          value={form.fitnessExpiry}
          onChange={(e) => setFormField("fitnessExpiry", e.target.value)}
          className={inputClass(false, true)}
        />
        <button onClick={() => onUpload("Fitness Certificate Expiry")} className={uploadBtnClass}>
          <Upload className="size-3.5" strokeWidth={1.9} />
          Attach
        </button>
      </FieldBox>

      <FieldBox label="Permit Type">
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

      <FieldBox label="Permit Expiry" pillIso={form.permitExpiry}>
        <input
          type="date"
          value={form.permitExpiry}
          onChange={(e) => setFormField("permitExpiry", e.target.value)}
          className={inputClass(false, true)}
        />
        <button onClick={() => onUpload("Permit Expiry")} className={uploadBtnClass}>
          <Upload className="size-3.5" strokeWidth={1.9} />
          Attach
        </button>
      </FieldBox>

      <FieldBox label="PUC (Pollution) Expiry" pillIso={form.pucExpiry}>
        <input
          type="date"
          value={form.pucExpiry}
          onChange={(e) => setFormField("pucExpiry", e.target.value)}
          className={inputClass(false, true)}
        />
        <button onClick={() => onUpload("PUC (Pollution) Expiry")} className={uploadBtnClass}>
          <Upload className="size-3.5" strokeWidth={1.9} />
          Attach
        </button>
      </FieldBox>
    </div>
  )
}
