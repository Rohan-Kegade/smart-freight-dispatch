import { Upload } from "lucide-react"
import { cn } from "@/lib/utils"
import { SettingsSaveBar } from "@/components/settings/SettingsSaveBar"
import type { UseCompanyProfileTab } from "@/hooks/useCompanyProfileTab"

const inputClass = (hasError = false) =>
  cn("w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[#14171c] outline-none", hasError ? "border-[#e6a3a3] bg-[#fffafa]" : "border-[#d5dae1] bg-white")

const timezones = ["Asia/Kolkata", "Asia/Dubai", "Asia/Singapore", "UTC"]
const currencies = ["INR", "USD", "EUR", "AED"]

export function CompanyProfileTab({ tab }: { tab: UseCompanyProfileTab }) {
  if (tab.loading || !tab.form) return <div className="text-[13px] text-[#98a2b3]">Loading…</div>
  const { form, errors, setField, onLogoFile } = tab

  return (
    <div className="flex flex-col gap-7">
      <div>
        <h2 className="m-0 mb-1 text-[15px] font-bold text-[#0f172a]">Company Profile</h2>
        <p className="m-0 text-[13px] text-[#64748b]">Core identity and contact details used across quotes, notifications and invoices.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 min-[560px]:grid-cols-2">
        <div className="col-span-full">
          <label className="mb-[6px] block text-xs font-semibold text-[#475467]">Company Logo</label>
          <div className="flex items-center gap-4">
            <div className="flex size-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#e2e8f0] bg-[#f8fafc]">
              {form.logoUrl ? <img src={form.logoUrl} alt="Logo" className="size-full object-cover" /> : <Upload className="size-5 text-[#cbd5e1]" strokeWidth={1.6} />}
            </div>
            <label className="cursor-pointer rounded-[9px] border border-[#d5dae1] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#475467] hover:bg-[#f4f6f8]">
              Upload logo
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
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Company Name *</label>
          <input value={form.companyName} onChange={(e) => setField("companyName", e.target.value)} className={inputClass(!!errors.companyName)} />
          {errors.companyName && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.companyName}</div>}
        </div>

        <div className="col-span-full">
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Registered Address *</label>
          <textarea rows={2} value={form.registeredAddress} onChange={(e) => setField("registeredAddress", e.target.value)} className={cn(inputClass(!!errors.registeredAddress), "resize-vertical")} />
          {errors.registeredAddress && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.registeredAddress}</div>}
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">GSTIN / Tax ID</label>
          <input value={form.gstin} onChange={(e) => setField("gstin", e.target.value.toUpperCase())} className={cn(inputClass(!!errors.gstin), "font-mono")} />
          {errors.gstin && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.gstin}</div>}
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Default Currency</label>
          <select value={form.defaultCurrency} onChange={(e) => setField("defaultCurrency", e.target.value)} className={cn(inputClass(), "appearance-none")}>
            {currencies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Contact Email *</label>
          <input value={form.contactEmail} onChange={(e) => setField("contactEmail", e.target.value)} className={inputClass(!!errors.contactEmail)} />
          {errors.contactEmail && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.contactEmail}</div>}
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Contact Phone *</label>
          <input value={form.contactPhone} onChange={(e) => setField("contactPhone", e.target.value)} className={inputClass(!!errors.contactPhone)} />
          {errors.contactPhone && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.contactPhone}</div>}
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Business Hours</label>
          <div className="flex items-center gap-2">
            <input type="time" value={form.businessHoursStart} onChange={(e) => setField("businessHoursStart", e.target.value)} className={inputClass()} />
            <span className="text-[12px] text-[#98a2b3]">to</span>
            <input type="time" value={form.businessHoursEnd} onChange={(e) => setField("businessHoursEnd", e.target.value)} className={inputClass()} />
          </div>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Operating Timezone</label>
          <select value={form.timezone} onChange={(e) => setField("timezone", e.target.value)} className={cn(inputClass(), "appearance-none")}>
            {timezones.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <SettingsSaveBar dirty={tab.dirty} saving={tab.saving} onSave={tab.save} onCancel={tab.cancel} />
    </div>
  )
}
