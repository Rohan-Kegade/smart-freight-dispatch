import { CalendarRange, DollarSign, MapPin, ShieldCheck, Target, WandSparkles } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Reveal } from "@/components/marketing/Reveal"
import { SectionHeading } from "@/components/marketing/SectionHeading"
import { features } from "@/lib/mock-data/landing"
import type { FeatureIcon } from "@/types/landing"

const ICONS: Record<FeatureIcon, LucideIcon> = {
  wand: WandSparkles,
  target: Target,
  "calendar-range": CalendarRange,
  "shield-check": ShieldCheck,
  "map-pin": MapPin,
  dollar: DollarSign,
}

const ICON_STYLE: Record<FeatureIcon, string> = {
  wand: "bg-[#eef0fe] text-[#4f46e5]",
  target: "bg-[#e6effd] text-[#1d4ed8]",
  "calendar-range": "bg-[#e0e9fb] text-[#1e3a8a]",
  "shield-check": "bg-[#e7f6ec] text-[#15803d]",
  "map-pin": "bg-[#fbf1e0] text-[#b45309]",
  dollar: "bg-[#f0eafc] text-[#6d28d9]",
}

export function FeaturesSection() {
  return (
    <section id="features" className="py-14 sm:py-[84px]">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <SectionHeading
          kicker="Features"
          title="Everything your dispatch desk needs"
          lead="One workspace for intake, matching, scheduling, and live execution — built for operations teams, not data scientists."
        />
        <div className="grid grid-cols-1 gap-4.5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => {
            const Icon = ICONS[f.icon]
            return (
              <Reveal
                key={f.title}
                className="rounded-2xl border border-[#e8ebef] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,.04)] transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-[3px] hover:border-[#d5e0f5] hover:shadow-[0_12px_30px_rgba(16,24,40,.09)]"
              >
                <div className={`flex size-11.5 items-center justify-center rounded-xl ${ICON_STYLE[f.icon]}`}>
                  <Icon className="size-5.5" strokeWidth={1.8} />
                </div>
                <div className="mt-3.75 text-[15.5px] font-extrabold tracking-[-.01em]">{f.title}</div>
                <div className="mt-1.75 text-[13.5px] leading-relaxed text-[#667085]">{f.body}</div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
