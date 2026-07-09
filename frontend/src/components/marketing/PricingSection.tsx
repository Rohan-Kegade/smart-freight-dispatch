import { Check } from "lucide-react"
import { Link } from "react-router-dom"
import { Reveal } from "@/components/marketing/Reveal"
import { SectionHeading } from "@/components/marketing/SectionHeading"
import { cn } from "@/lib/utils"
import { pricingTiers } from "@/lib/mock-data/landing"
import type { BillingCycle } from "@/types/landing"

const usd = (n: number) => "$" + n.toLocaleString("en-US")

interface PricingSectionProps {
  billing: BillingCycle
  onSetBilling: (cycle: BillingCycle) => void
  onCta: (message: string) => void
}

export function PricingSection({ billing, onSetBilling, onCta }: PricingSectionProps) {
  const annual = billing === "annual"

  return (
    <section id="pricing" className="py-14 sm:py-[84px]">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <SectionHeading
          kicker="Pricing"
          title="Simple, transparent pricing"
          lead="Every plan includes the matching engine and live tracking. Scale up as your fleet grows."
        />

        <div className="relative left-1/2 mx-auto mb-9 inline-flex -translate-x-1/2 items-center gap-0.75 rounded-xl bg-[#eef1f4] p-1">
          <button
            onClick={() => onSetBilling("monthly")}
            className={cn(
              "inline-flex items-center gap-1.75 rounded-[9px] px-4.5 py-2.25 text-[13.5px] font-bold",
              !annual ? "bg-white text-[#14171c] shadow-[0_1px_2px_rgba(16,24,40,.12)]" : "text-[#8b96a5]"
            )}
          >
            Monthly
          </button>
          <button
            onClick={() => onSetBilling("annual")}
            className={cn(
              "inline-flex items-center gap-1.75 rounded-[9px] px-4.5 py-2.25 text-[13.5px] font-bold",
              annual ? "bg-white text-[#14171c] shadow-[0_1px_2px_rgba(16,24,40,.12)]" : "text-[#8b96a5]"
            )}
          >
            Annual
            <span className="rounded-[20px] bg-[#e7f6ec] px-1.75 py-0.5 text-[10.5px] font-bold text-[#15803d]">Save 20%</span>
          </button>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-4.5 lg:grid-cols-3">
          {pricingTiers.map((t) => {
            const price = t.monthlyPrice === null ? "Custom" : usd(annual ? t.annualPrice! : t.monthlyPrice)
            const priceNote = t.monthlyPrice === null ? "Tailored to your fleet" : annual ? "billed annually · 20% off" : "billed monthly"
            return (
              <Reveal
                key={t.id}
                className={cn(
                  "relative flex flex-col rounded-[18px] bg-white",
                  t.popular
                    ? "border-2 border-[#2563eb] px-6 pt-7.5 pb-6 shadow-[0_16px_40px_rgba(37,99,235,.16)] lg:-translate-y-2"
                    : "border border-[#e8ebef] p-6 shadow-[0_1px_2px_rgba(16,24,40,.04)]"
                )}
              >
                {t.popular && (
                  <div className="absolute -top-3 left-6 rounded-[20px] bg-[#2563eb] px-3 py-1 text-[11px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.35)]">
                    Most popular
                  </div>
                )}
                <div className="text-[15px] font-extrabold tracking-[-.01em]">{t.name}</div>
                <div className="mt-1.25 min-h-9.5 text-[13px] leading-relaxed text-[#667085]">{t.description}</div>
                <div className="mt-4.5 mb-0.5 flex items-baseline gap-1.5">
                  <span className="font-mono text-[34px] font-extrabold tracking-[-.03em] text-[#0d1420]">{price}</span>
                  {t.monthlyPrice !== null && <span className="text-[13px] font-semibold text-[#98a2b3]">/mo</span>}
                </div>
                <div className="min-h-4.5 text-xs text-[#98a2b3]">{priceNote}</div>
                <div className="mt-4.5 flex flex-col gap-2 border-t border-[#eef1f4] pt-4.5">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-[#344054]">
                    <Check className="size-4 flex-shrink-0 text-[#2563eb]" strokeWidth={2.5} />
                    {t.vehicleLimit}
                  </div>
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-[#344054]">
                    <Check className="size-4 flex-shrink-0 text-[#2563eb]" strokeWidth={2.5} />
                    {t.userLimit}
                  </div>
                </div>
                {t.monthlyPrice === null ? (
                  <button
                    onClick={() => onCta("✉ Opening sales contact…")}
                    className={cn(
                      "mt-5 block rounded-[10px] p-3 text-center text-sm font-bold",
                      t.popular
                        ? "bg-[#2563eb] text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
                        : "border border-[#d5dae1] text-[#344054] hover:border-[#c3cad4] hover:bg-[#f4f6f8]"
                    )}
                  >
                    {t.cta}
                  </button>
                ) : (
                  <Link
                    to="/signup"
                    className={cn(
                      "mt-5 block rounded-[10px] p-3 text-center text-sm font-bold",
                      t.popular
                        ? "bg-[#2563eb] text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
                        : "border border-[#d5dae1] text-[#344054] hover:border-[#c3cad4] hover:bg-[#f4f6f8]"
                    )}
                  >
                    {t.cta}
                  </Link>
                )}
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
