import { ChevronRight, CircleCheckBig, Inbox, MapPin, Sparkles } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Reveal } from "@/components/marketing/Reveal"
import { SectionHeading } from "@/components/marketing/SectionHeading"
import { steps } from "@/lib/mock-data/landing"
import type { StepIcon } from "@/types/landing"

const ICONS: Record<StepIcon, LucideIcon> = {
  inbox: Inbox,
  sparkles: Sparkles,
  check: CircleCheckBig,
  "map-pin": MapPin,
}

export function HowItWorksSection() {
  return (
    <section id="how" className="border-y border-[#f0f2f5] bg-[#f7f9fc] py-14 sm:py-[84px]">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <SectionHeading kicker="How it works" title="From phone call to assigned trip in seconds" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 lg:gap-3.5">
          {steps.map((s, i) => {
            const Icon = ICONS[s.icon]
            return (
              <Reveal key={s.title} className="relative rounded-2xl border border-[#e8ebef] bg-white p-5.5 shadow-[0_1px_2px_rgba(16,24,40,.04)]">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-7 flex-shrink-0 items-center justify-center rounded-lg bg-[#101725] font-mono text-[13px] font-extrabold text-white">
                    {i + 1}
                  </span>
                  <span className="flex size-8.5 items-center justify-center rounded-[9px] bg-[#e6effd] text-[#1d4ed8]">
                    <Icon className="size-4.5" strokeWidth={1.8} />
                  </span>
                </div>
                <div className="mt-3.5 text-[15.5px] font-extrabold tracking-[-.01em]">{s.title}</div>
                <div className="mt-1.5 text-[13px] leading-relaxed text-[#667085]">{s.body}</div>
                {i < steps.length - 1 && (
                  <span className="absolute top-1/2 -right-2.75 z-[2] hidden -translate-y-1/2 rounded-full bg-[#f7f9fc] lg:flex">
                    <ChevronRight className="size-5 text-[#c3cad4]" strokeWidth={2.2} />
                  </span>
                )}
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
