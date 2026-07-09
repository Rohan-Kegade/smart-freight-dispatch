import { Truck } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"

interface AuthLayoutProps {
  children: ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <div className="relative hidden w-[42%] max-w-[520px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#2563eb] to-[#1e3a8a] px-12 py-12 text-white lg:flex">
        <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 size-96 rounded-full bg-white/10 blur-3xl" />

        <Link to="/" className="relative flex items-center gap-2.5">
          <div className="flex size-9 flex-shrink-0 items-center justify-center rounded-[10px] bg-white/15 backdrop-blur">
            <Truck className="size-5" strokeWidth={2} />
          </div>
          <span className="text-lg font-extrabold tracking-tight">Fleetline</span>
        </Link>

        <div className="relative">
          <h1 className="m-0 mb-3 text-[32px] leading-tight font-extrabold tracking-tight">Smart dispatch for your fleet</h1>
          <p className="m-0 max-w-[380px] text-[15px] leading-relaxed text-white/80">
            Match requests to the right vehicle and driver in seconds, track every trip live, and keep compliance on autopilot.
          </p>
        </div>

        <p className="relative m-0 text-[12.5px] text-white/60">© {new Date().getFullYear()} Fleetline Logistics. Internal use only.</p>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[420px]">{children}</div>
      </div>
    </div>
  )
}
