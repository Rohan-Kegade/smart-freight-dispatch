import { Link } from "react-router-dom"
import { Menu, Truck } from "lucide-react"

const NAV_LINKS = [
  { label: "Product", id: "product" },
  { label: "Problem", id: "problem" },
  { label: "How It Works", id: "how" },
  { label: "Features", id: "features" },
  { label: "About", id: "about" },
  { label: "Pricing", id: "pricing" },
  { label: "FAQ", id: "faq" },
]

interface LandingNavbarProps {
  navOpen: boolean
  onToggleNav: () => void
  onNavLinkClick: (id: string) => void
}

export function LandingNavbar({ navOpen, onToggleNav, onNavLinkClick }: LandingNavbarProps) {
  return (
    <nav className="fixed inset-x-0 top-0 z-[100] border-b border-[#eef1f4] bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-5 px-5 py-3 sm:px-8 lg:px-8 lg:py-3.5">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault()
            onNavLinkClick("top")
          }}
          className="flex items-center gap-2.5"
        >
          <div className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563eb] to-[#1e40af] shadow-[0_2px_8px_rgba(37,99,235,.35)]">
            <Truck className="size-[17px] text-white" strokeWidth={2} />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-[#101725]">Fleetline</span>
        </a>

        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7.5 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault()
                onNavLinkClick(link.id)
              }}
              className="cursor-pointer text-sm font-semibold text-[#475467] hover:text-[#101725]"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-4 lg:flex">
          <Link to="/login" className="cursor-pointer text-sm font-bold text-[#344054] hover:text-[#101725]">
            Log In
          </Link>
          <a
            href="#pricing"
            onClick={(e) => {
              e.preventDefault()
              onNavLinkClick("pricing")
            }}
            className="cursor-pointer rounded-[9px] bg-[#2563eb] px-4.5 py-2.5 text-sm font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
          >
            Get Started
          </a>
        </div>

        <button
          onClick={onToggleNav}
          className="flex size-10 items-center justify-center rounded-[10px] border border-[#e3e7ec] bg-white lg:hidden"
        >
          <Menu className="size-5.5 text-[#101725]" strokeWidth={2} />
        </button>
      </div>

      {navOpen && (
        <div className="animate-in fade-in slide-in-from-top-2 flex flex-col gap-1 border-t border-[#eef1f4] bg-white px-5 pt-2.5 pb-4.5 duration-150 lg:hidden">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault()
                onNavLinkClick(link.id)
              }}
              className="cursor-pointer rounded-lg px-2 py-2.5 text-[15px] font-semibold text-[#344054]"
            >
              {link.label}
            </a>
          ))}
          <div className="my-1.5 h-px bg-[#eef1f4]" />
          <Link to="/login" className="rounded-lg px-2 py-2.5 text-[15px] font-semibold text-[#344054]">
            Log In
          </Link>
          <a
            href="#pricing"
            onClick={(e) => {
              e.preventDefault()
              onNavLinkClick("pricing")
            }}
            className="mt-1 cursor-pointer rounded-[9px] bg-[#2563eb] p-3 text-center text-[15px] font-bold text-white"
          >
            Get Started
          </a>
        </div>
      )}
    </nav>
  )
}
