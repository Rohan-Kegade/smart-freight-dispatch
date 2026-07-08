import { cn } from "@/lib/utils"
import type { UseSignupWizard } from "@/hooks/useSignupWizard"

const inputClass = (hasError = false) =>
  cn(
    "w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[#14171c] outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15",
    hasError ? "border-[#e6a3a3] bg-[#fffafa]" : "border-[#d5dae1] bg-white"
  )

const industries = ["Freight & Logistics", "E-commerce & Retail", "Manufacturing", "FMCG / Consumer Goods", "Cold Chain / Pharma", "Other"]
const sizes: { value: "" | "1-10" | "11-50" | "51-200" | "200+"; label: string }[] = [
  { value: "", label: "Not sure yet" },
  { value: "1-10", label: "1–10 vehicles" },
  { value: "11-50", label: "11–50 vehicles" },
  { value: "51-200", label: "51–200 vehicles" },
  { value: "200+", label: "200+ vehicles" },
]
const countries = ["India", "United Arab Emirates", "Singapore", "United States", "United Kingdom", "Other"]

export function CompanyDetailsStep({ f }: { f: UseSignupWizard }) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <label htmlFor="companyName" className="mb-[6px] block text-xs font-semibold text-[#475467]">
          Company / Organization Name *
        </label>
        <input
          id="companyName"
          value={f.company.companyName}
          onChange={(e) => f.setCompanyField("companyName", e.target.value)}
          onBlur={f.blurCompanyName}
          aria-invalid={!!(f.companyNameError || f.companyError)}
          className={inputClass(!!(f.companyNameError || f.companyError))}
          placeholder="e.g. Bhiwandi Freight Movers Pvt. Ltd."
        />
        {(f.companyNameError || f.companyError) && (
          <div className="mt-1 text-[11px] font-semibold text-[#c0261c]" role="alert">
            {f.companyNameError || f.companyError}
          </div>
        )}
      </div>

      <div>
        <label htmlFor="industry" className="mb-[6px] block text-xs font-semibold text-[#475467]">
          Business Type / Industry
        </label>
        <select id="industry" value={f.company.industry} onChange={(e) => f.setCompanyField("industry", e.target.value)} className={cn(inputClass(), "appearance-none")}>
          {industries.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="size" className="mb-[6px] block text-xs font-semibold text-[#475467]">
          Company Size
        </label>
        <select id="size" value={f.company.size} onChange={(e) => f.setCompanyField("size", e.target.value as typeof f.company.size)} className={cn(inputClass(), "appearance-none")}>
          {sizes.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="country" className="mb-[6px] block text-xs font-semibold text-[#475467]">
          Country / Region *
        </label>
        <select
          id="country"
          value={f.company.country}
          onChange={(e) => f.setCompanyField("country", e.target.value)}
          onBlur={f.blurCountry}
          className={cn(inputClass(!!f.countryError), "appearance-none")}
        >
          {countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {f.countryError && (
          <div className="mt-1 text-[11px] font-semibold text-[#c0261c]" role="alert">
            {f.countryError}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={f.continueFromCompany}
        disabled={f.checkingCompany}
        className="mt-1 flex w-full items-center justify-center gap-2 rounded-[10px] border-none bg-[#2563eb] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:pointer-events-none disabled:opacity-60"
      >
        {f.checkingCompany ? "Checking…" : "Continue"}
      </button>
    </div>
  )
}
