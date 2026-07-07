import { Truck } from "lucide-react"
import { cn } from "@/lib/utils"
import { navItems } from "@/lib/mock-data/dashboard"

interface SidebarProps {
  navOpen: boolean
  onNavItemClick: () => void
  onClose: () => void
}

export function Sidebar({ navOpen, onNavItemClick, onClose }: SidebarProps) {
  return (
    <>
      <div
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-[70] bg-[rgba(8,12,20,.5)] sm:hidden",
          navOpen ? "block" : "hidden"
        )}
      />
      <aside
        className={cn(
          "fixed top-0 left-0 z-[80] flex h-screen w-[236px] flex-shrink-0 flex-col overflow-y-auto bg-[#101725] text-[#cbd3e0] transition-transform duration-200 ease-out sm:sticky sm:w-[74px] lg:w-[236px]",
          navOpen
            ? "translate-x-0 shadow-[0_0_40px_rgba(0,0,0,.3)] sm:shadow-none"
            : "-translate-x-full sm:translate-x-0"
        )}
      >
        <div className="flex min-h-16 items-center gap-[11px] px-[18px] pt-5 pb-[22px]">
          <div className="flex size-8 flex-shrink-0 items-center justify-center rounded-[9px] bg-gradient-to-br from-[#2563eb] to-[#1e40af] shadow-[0_2px_8px_rgba(37,99,235,.35)]">
            <Truck className="size-[18px] text-white" strokeWidth={2} />
          </div>
          <span className="truncate text-[17px] font-extrabold tracking-tight text-white sm:hidden lg:inline">
            Fleetline
          </span>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5 px-3">
          {navItems.map((item) => (
            <a
              key={item.label}
              href="#"
              onClick={(e) => {
                e.preventDefault()
                onNavItemClick()
              }}
              className={cn(
                "flex items-center gap-3 rounded-[9px] px-3 py-2.5 font-semibold transition-colors sm:justify-center sm:px-0 sm:py-[11px] lg:justify-start lg:px-3 lg:py-2.5",
                item.active
                  ? "bg-[rgba(37,99,235,.16)] text-white shadow-[inset_2px_0_0_#2563eb]"
                  : "text-[#9aa6b8] hover:bg-white/[.06] hover:text-[#e2e8f0]"
              )}
            >
              <item.icon className="size-[18px] flex-shrink-0" strokeWidth={1.8} />
              <span className="truncate text-sm sm:hidden lg:inline">{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="mt-2 flex items-center gap-[11px] border-t border-white/[.07] px-[18px] py-[14px] sm:justify-center sm:px-0 lg:justify-start lg:px-[18px]">
          <div className="flex size-8 flex-shrink-0 items-center justify-center rounded-full bg-[#334155] text-[13px] font-bold text-[#cbd5e1]">
            DM
          </div>
          <div className="sm:hidden lg:block">
            <div className="text-[13px] leading-tight font-semibold text-[#e2e8f0]">
              Dispatch Ops
            </div>
            <div className="text-[11px] leading-tight text-[#7d8899]">West Zone · Pune</div>
          </div>
        </div>
      </aside>
    </>
  )
}
