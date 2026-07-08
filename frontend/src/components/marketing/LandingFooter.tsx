import { Link } from "react-router-dom"
import { Mail, Truck } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { footerColumns } from "@/lib/mock-data/landing"

interface Social {
  glyph: string
  icon?: LucideIcon
  message: string
}

const SOCIALS: Social[] = [
  { glyph: "in", message: "▸ LinkedIn" },
  { glyph: "𝕏", message: "▸ X / Twitter" },
  { glyph: "", icon: Mail, message: "▸ Email us" },
]

interface LandingFooterProps {
  onScrollTo: (id: string) => void
  onPlaceholder: (message: string) => void
}

export function LandingFooter({ onScrollTo, onPlaceholder }: LandingFooterProps) {
  return (
    <footer className="bg-[#0d1420] pt-11 text-[#cbd3de] sm:pt-15">
      <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-9 px-5 pb-9 sm:px-8 sm:pb-11 lg:grid-cols-[1.4fr_2fr] lg:gap-14">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <div className="flex size-[30px] items-center justify-center rounded-lg bg-gradient-to-br from-[#2563eb] to-[#1e40af]">
              <Truck className="size-[17px] text-white" strokeWidth={2} />
            </div>
            <span className="text-[17px] font-extrabold text-white">Fleetline</span>
          </div>
          <p className="m-0 mt-3.5 max-w-[260px] text-[13px] leading-relaxed text-[#8b96a5]">
            AI-assisted dispatch and fleet management for modern freight transport companies.
          </p>
          <div className="mt-4.5 flex gap-2.5">
            {SOCIALS.map((s) => (
              <button
                key={s.message}
                onClick={() => onPlaceholder(s.message)}
                className="flex size-8.5 items-center justify-center rounded-[9px] bg-[#1a2536] text-sm font-bold text-[#cbd3de] hover:bg-[#243147] hover:text-white"
              >
                {s.icon ? <s.icon className="size-3.75" strokeWidth={2} /> : s.glyph}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-7 sm:grid-cols-3">
          {footerColumns.map((col) => (
            <div key={col.heading}>
              <div className="mb-3.75 text-xs font-extrabold tracking-[.06em] text-white uppercase">{col.heading}</div>
              <div className="flex flex-col gap-2.25">
                {col.links.map((l) =>
                  l.href?.startsWith("#") ? (
                    <a
                      key={l.label}
                      href={l.href}
                      onClick={(e) => {
                        e.preventDefault()
                        onScrollTo(l.href!.slice(1))
                      }}
                      className="cursor-pointer text-[13.5px] text-[#8b96a5] hover:text-[#e2e8f0]"
                    >
                      {l.label}
                    </a>
                  ) : l.href ? (
                    <Link key={l.label} to={l.href} className="text-[13.5px] text-[#8b96a5] hover:text-[#e2e8f0]">
                      {l.label}
                    </Link>
                  ) : (
                    <button
                      key={l.label}
                      onClick={() => onPlaceholder(`▸ ${l.label}`)}
                      className="text-left text-[13.5px] text-[#8b96a5] hover:text-[#e2e8f0]"
                    >
                      {l.label}
                    </button>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3 border-t border-[#1a2536] px-5 py-5 text-[12.5px] text-[#8b96a5] sm:px-8">
        <span>© {new Date().getFullYear()} Fleetline Technologies. All rights reserved.</span>
        <span className="text-[#5c6675]">Made for dispatch teams across India 🇮🇳</span>
      </div>
    </footer>
  )
}
