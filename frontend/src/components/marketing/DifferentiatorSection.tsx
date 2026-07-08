import { Check, X } from "lucide-react"
import { Reveal } from "@/components/marketing/Reveal"
import { contrastBad, contrastGood, diffPoints } from "@/lib/mock-data/landing"

export function DifferentiatorSection() {
  return (
    <section id="about" className="bg-[#0d1420] py-14 text-[#e2e8f0] sm:py-[84px]">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-9 lg:grid-cols-2 lg:gap-14">
          <Reveal className="min-w-0">
            <span className="text-xs font-extrabold tracking-[.1em] text-[#2563eb] uppercase">Why Fleetline</span>
            <h2 className="m-0 mt-3.5 text-[27px] leading-[1.12] font-extrabold tracking-[-.025em] text-balance text-white sm:text-[36px]">
              Deterministic engine. AI where it earns trust.
            </h2>
            <p className="mt-4 max-w-[560px] text-base leading-relaxed text-[#94a3b8]">
              Your matches come from a transparent, rule-based engine — capacity, proximity, compliance, cost — so every
              recommendation is explainable and repeatable. AI is layered on only to understand incoming requests and
              explain decisions in plain language. No black box deciding who hauls your freight.
            </p>
            <div className="mt-5.5 flex flex-col gap-2.75">
              {diffPoints.map((d) => (
                <div key={d} className="flex items-start gap-2.75">
                  <span className="mt-px flex size-5.5 flex-shrink-0 items-center justify-center rounded-full bg-[#16a34a]">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  <span className="text-sm leading-snug text-[#cbd5e1]">{d}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className="grid grid-cols-2 overflow-hidden rounded-[18px] border border-[#223047] bg-[#141d2e]">
            <div className="border-r border-[#223047] p-5.5">
              <div className="mb-4 text-[12.5px] font-extrabold tracking-[.05em] text-[#8b96a5] uppercase">Black-box AI apps</div>
              {contrastBad.map((c) => (
                <div key={c} className="mb-3.25 flex gap-2">
                  <X className="mt-0.5 size-3.75 flex-shrink-0 text-[#c0261c]" strokeWidth={2.4} />
                  <span className="text-[13px] leading-relaxed text-[#667085]">{c}</span>
                </div>
              ))}
            </div>
            <div className="bg-gradient-to-b from-[#2563eb]/12 to-transparent p-5.5">
              <div className="mb-4 text-[12.5px] font-extrabold tracking-[.05em] text-[#60a5fa] uppercase">Fleetline</div>
              {contrastGood.map((c) => (
                <div key={c} className="mb-3.25 flex gap-2">
                  <Check className="mt-0.5 size-3.75 flex-shrink-0 text-[#16a34a]" strokeWidth={2.6} />
                  <span className="text-[13px] leading-relaxed font-semibold text-[#cbd5e1]">{c}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
