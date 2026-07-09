import { Clock, EyeOff, ShieldAlert } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Reveal } from "@/components/marketing/Reveal"
import { SectionHeading } from "@/components/marketing/SectionHeading"
import { problems } from "@/lib/mock-data/landing"
import type { ProblemIcon } from "@/types/landing"

const ICONS: Record<ProblemIcon, LucideIcon> = {
  clock: Clock,
  "shield-alert": ShieldAlert,
  "eye-off": EyeOff,
}

const ICON_STYLE: Record<ProblemIcon, string> = {
  clock: "bg-[#fbf1e0] text-[#b45309]",
  "shield-alert": "bg-[#f0eafc] text-[#6d28d9]",
  "eye-off": "bg-[#fbe9e9] text-[#c0261c]",
}

export function ProblemSection() {
  return (
    <section id="problem" className="py-14 sm:py-[84px]">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <SectionHeading
          kicker="The problem"
          title="Manual dispatch doesn't scale"
          lead="Every request becomes a judgment call. As your fleet grows, the guesswork compounds into missed SLAs and idle trucks."
        />
        <div className="grid grid-cols-1 gap-4.5 lg:grid-cols-3">
          {problems.map((p) => {
            const Icon = ICONS[p.icon]
            return (
              <Reveal key={p.title} className="rounded-2xl border border-[#e8ebef] bg-white p-6.5 shadow-[0_1px_2px_rgba(16,24,40,.04)]">
                <div className={`flex size-11.5 items-center justify-center rounded-xl ${ICON_STYLE[p.icon]}`}>
                  <Icon className="size-5.5" strokeWidth={1.8} />
                </div>
                <div className="mt-3.5 text-base font-extrabold tracking-[-.01em]">{p.title}</div>
                <div className="mt-1.75 text-[13.5px] leading-relaxed text-[#667085]">{p.body}</div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
