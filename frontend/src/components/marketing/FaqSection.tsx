import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Reveal } from "@/components/marketing/Reveal"
import { SectionHeading } from "@/components/marketing/SectionHeading"
import { faqs } from "@/lib/mock-data/landing"

interface FaqSectionProps {
  openFaqIds: Set<string>
  onToggleFaq: (id: string) => void
}

export function FaqSection({ openFaqIds, onToggleFaq }: FaqSectionProps) {
  return (
    <section id="faq" className="border-t border-[#f0f2f5] py-14 sm:py-[84px]">
      <div className="mx-auto max-w-[760px] px-5 sm:px-8">
        <SectionHeading kicker="FAQ" title="Pricing questions" />
        {faqs.map((f, i) => {
          const open = openFaqIds.has(f.id)
          return (
            <Reveal
              key={f.id}
              delay={i * 70}
              className={cn("mb-2.5 overflow-hidden rounded-xl border border-[#e8ebef]", open ? "bg-[#fafbfc]" : "bg-white")}
            >
              <button
                onClick={() => onToggleFaq(f.id)}
                className="flex w-full items-center justify-between gap-3 px-4.5 py-3.75 text-left text-[14.5px] font-bold text-[#14171c]"
              >
                <span>{f.question}</span>
                <ChevronDown
                  className={cn("size-4.5 flex-shrink-0 text-[#98a2b3] transition-transform duration-150", open && "rotate-180")}
                  strokeWidth={2.2}
                />
              </button>
              {open && <div className="px-4.5 pb-4 text-[13.5px] leading-relaxed text-[#667085]">{f.answer}</div>}
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
