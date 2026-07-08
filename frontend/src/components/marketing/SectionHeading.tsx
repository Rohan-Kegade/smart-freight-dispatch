import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { Reveal } from "@/components/marketing/Reveal"

interface SectionHeadingProps {
  kicker: string
  title: string
  lead?: ReactNode
  dark?: boolean
}

export function SectionHeading({ kicker, title, lead, dark }: SectionHeadingProps) {
  return (
    <Reveal className="mx-auto mb-11 max-w-[640px] text-center">
      <span className="inline-block text-xs font-extrabold tracking-[.1em] text-[#2563eb] uppercase">{kicker}</span>
      <h2
        className={cn(
          "m-0 mt-3 text-[27px] leading-[1.12] font-extrabold tracking-[-.025em] text-balance sm:text-[36px]",
          dark ? "text-white" : "text-[#0d1420]"
        )}
      >
        {title}
      </h2>
      {lead && <p className={cn("mx-auto mt-4 max-w-[560px] text-base leading-relaxed", dark ? "text-[#94a3b8]" : "text-[#667085]")}>{lead}</p>}
    </Reveal>
  )
}
