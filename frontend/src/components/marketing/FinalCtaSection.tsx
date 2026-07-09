import { Link } from "react-router-dom"
import { Reveal } from "@/components/marketing/Reveal"

interface FinalCtaSectionProps {
  onScrollTo: (id: string) => void
}

export function FinalCtaSection({ onScrollTo }: FinalCtaSectionProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#1d4ed8] to-[#1e3a8a] px-5 py-14 sm:px-8 sm:py-[84px]">
      <div className="pointer-events-none absolute -top-30 left-[30%] size-[480px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,.12),transparent_66%)]" />
      <Reveal className="relative mx-auto max-w-[720px] text-center">
        <h2 className="m-0 text-[28px] leading-[1.1] font-extrabold tracking-[-.025em] text-white sm:text-[40px]">
          Ready to dispatch smarter?
        </h2>
        <p className="mt-4 text-[16.5px] leading-relaxed text-white/85">
          Join fleets moving from gut-feel to explainable, instant matching. Set up in a day.
        </p>
        <div className="mt-7.5 flex flex-wrap justify-center gap-3">
          <Link
            to="/signup"
            className="inline-flex items-center justify-center rounded-[11px] bg-white px-6.5 py-3.5 text-[15px] font-bold text-[#1d4ed8] shadow-[0_8px_24px_rgba(8,12,20,.2)] hover:brightness-105"
          >
            Get Started
          </Link>
          <a
            href="#demo"
            onClick={(e) => {
              e.preventDefault()
              onScrollTo("demo")
            }}
            className="inline-flex items-center justify-center rounded-[11px] border border-white/30 bg-white/12 px-6 py-3.5 text-[15px] font-bold text-white hover:bg-white/20"
          >
            Book a Demo
          </a>
        </div>
      </Reveal>
    </section>
  )
}
