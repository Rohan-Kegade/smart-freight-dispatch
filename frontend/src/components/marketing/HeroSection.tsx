import { CirclePlay, Sparkles } from "lucide-react"
import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"
import { Reveal } from "@/components/marketing/Reveal"
import { heroMatches, trustLogos } from "@/lib/mock-data/landing"

const RING_SIZE = 42
const RING_STROKE = 5
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

function scoreColor(score: number) {
  if (score >= 90) return "#16a34a"
  if (score >= 82) return "#3f9142"
  return "#d97706"
}

interface HeroSectionProps {
  onScrollTo: (id: string) => void
}

export function HeroSection({ onScrollTo }: HeroSectionProps) {
  return (
    <section id="product" className="relative overflow-hidden border-b border-[#f0f2f5] bg-gradient-to-b from-[#f7f9fc] to-white">
      <div className="pointer-events-none absolute -top-40 -right-30 size-[560px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,.14),transparent_66%)]" />

      <div className="relative mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-11 px-5 py-12 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-14 lg:px-8 lg:py-[84px]">
        <div className="min-w-0">
          <Reveal className="mb-5 inline-flex items-center gap-1.5 rounded-[20px] bg-[#e6effd] px-3.5 py-1.5 text-[12.5px] font-bold text-[#1d4ed8]">
            <span className="size-1.5 rounded-full bg-[#16a34a]" />
            Deterministic dispatch for freight fleets
          </Reveal>
          <Reveal delay={90}>
            <h1 className="m-0 text-[34px] leading-[1.06] font-extrabold tracking-[-.03em] text-balance text-[#0d1420] sm:text-[42px] lg:text-[50px]">
              The right truck, the right driver — decided in seconds, not guesswork.
            </h1>
          </Reveal>
          <Reveal delay={180}>
            <p className="mt-5 max-w-[520px] text-[15.5px] leading-relaxed text-[#667085] sm:text-[17px]">
              Fleetline replaces manual, experience-dependent dispatch with a transparent matching engine that instantly
              recommends the right vehicle, driver, and time slot — with full real-time visibility across your fleet.
            </p>
          </Reveal>
          <Reveal delay={270} className="mt-7.5 flex flex-wrap gap-3">
            <Link
              to="/signup"
              className="inline-flex items-center justify-center rounded-[11px] bg-[#2563eb] px-6 py-3.5 text-[15px] font-bold text-white shadow-[0_4px_14px_rgba(37,99,235,.32)] hover:brightness-110"
            >
              Start free trial
            </Link>
            <a
              href="#demo"
              onClick={(e) => {
                e.preventDefault()
                onScrollTo("demo")
              }}
              className="inline-flex items-center gap-2 rounded-[11px] border border-[#dfe3e8] bg-white px-5.5 py-3.5 text-[15px] font-bold text-[#344054] hover:border-[#c9d0d9] hover:bg-[#eef4ff]"
            >
              <CirclePlay className="size-4" strokeWidth={2} />
              Book a demo
            </a>
          </Reveal>
          <Reveal delay={360} className="mt-10 flex flex-col gap-3">
            <span className="text-xs font-semibold text-[#98a2b3]">Trusted by fleets around the world</span>
            <div className="flex flex-wrap gap-2.5">
              {trustLogos.map((l) => (
                <div key={l.label} className="rounded-lg bg-[#f1f3f6] px-3.5 py-2 text-[13px] font-bold tracking-[.02em] text-[#b0b7c3]">
                  {l.label}
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal delay={180} className="flex min-w-0 justify-center">
          <div className="w-full max-w-[400px] animate-none rounded-[18px] border border-[#e8ebef] bg-white p-4.5 shadow-[0_24px_60px_rgba(16,24,40,.14)] lg:animate-[floaty_5s_ease-in-out_infinite]">
            <div className="mb-3.5 flex items-center justify-between gap-2.5">
              <span className="text-[11px] font-bold tracking-[.05em] text-[#8b96a5] uppercase">Best matches · REQ-1042</span>
              <span className="rounded-[20px] bg-[#e6f6fb] px-2.5 py-[3px] text-[10.5px] font-bold text-[#0e7490]">Refrigerated · 8t</span>
            </div>

            {heroMatches.map((m) => (
              <div
                key={m.plate}
                className={cn(
                  "mb-2 flex items-center gap-3 rounded-xl border px-3 py-2.5",
                  m.top ? "border-[#c9ddfb] bg-[#f5f9ff]" : "border-[#eef1f4] bg-[#fafbfc]"
                )}
              >
                <div className="relative size-[42px] flex-shrink-0">
                  <svg width={RING_SIZE} height={RING_SIZE} viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}>
                    <circle
                      cx={RING_SIZE / 2}
                      cy={RING_SIZE / 2}
                      r={RING_RADIUS}
                      fill="none"
                      stroke="#eef1f4"
                      strokeWidth={RING_STROKE}
                    />
                    <circle
                      cx={RING_SIZE / 2}
                      cy={RING_SIZE / 2}
                      r={RING_RADIUS}
                      fill="none"
                      stroke={scoreColor(m.score)}
                      strokeWidth={RING_STROKE}
                      strokeLinecap="round"
                      strokeDasharray={`${(RING_CIRCUMFERENCE * m.score) / 100} ${RING_CIRCUMFERENCE}`}
                      transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-[11.5px] font-extrabold text-[#14171c]">
                    {m.score}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[12.5px] font-semibold text-[#14171c]">{m.plate}</div>
                  <div className="text-[11.5px] text-[#98a2b3]">
                    {m.driver} · {m.eta}
                  </div>
                </div>
                {m.top && (
                  <span className="flex-shrink-0 rounded-[20px] bg-[#2563eb] px-2 py-[3px] text-[10px] font-bold text-white">
                    Top
                  </span>
                )}
              </div>
            ))}

            <div className="mt-1 flex items-start gap-2 rounded-[10px] border border-[#e8eafd] bg-gradient-to-b from-[#f7f8ff] to-[#f9f9fd] px-2.75 py-2.5 text-[11.5px] leading-relaxed text-[#3f4756]">
              <span className="flex size-4.5 flex-shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-[#6366f1] to-[#4f46e5] text-white">
                <Sparkles className="size-2.75" strokeWidth={2} />
              </span>
              Cold-chain certified, 2 km from pickup, idle from 2pm — no conflicts.
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
