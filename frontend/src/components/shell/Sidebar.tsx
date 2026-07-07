import { Link, useLocation } from "react-router-dom"
import { ChevronLeft, ChevronRight, Truck } from "lucide-react"
import { cn } from "@/lib/utils"
import { navItems } from "@/lib/nav"

interface SidebarProps {
  navOpen: boolean
  onClose: () => void
  onPlaceholderClick: (label: string) => void
  collapsed: boolean
  onToggleCollapsed: () => void
}

export function Sidebar({ navOpen, onClose, onPlaceholderClick, collapsed, onToggleCollapsed }: SidebarProps) {
  const { pathname } = useLocation()
  const labelClass = collapsed ? "sm:hidden" : "sm:inline"
  const labelBlockClass = collapsed ? "sm:hidden" : "sm:block"
  const railJustify = collapsed ? "sm:justify-center sm:px-0" : "sm:justify-start sm:px-[18px]"
  const railJustifyNav = collapsed ? "sm:justify-center sm:px-0 sm:py-[11px]" : "sm:justify-start sm:px-3 sm:py-2.5"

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
          "fixed top-0 left-0 z-[80] flex h-screen w-[236px] flex-shrink-0 flex-col overflow-y-auto bg-[#101725] text-[#cbd3e0] transition-[width,transform] duration-500 ease-out sm:sticky",
          collapsed ? "sm:w-[74px]" : "sm:w-[236px]",
          navOpen
            ? "translate-x-0 shadow-[0_0_40px_rgba(0,0,0,.3)] sm:shadow-none"
            : "-translate-x-full sm:translate-x-0"
        )}
      >
        <button
          onClick={onToggleCollapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute top-[26px] -right-0 z-10 hidden size-6 items-center justify-center rounded-full border border-[#232b3a] bg-[#182236] text-[#9aa6b8] shadow-sm hover:text-white sm:flex"
        >
          {collapsed ? <ChevronRight className="size-3.5" strokeWidth={2.2} /> : <ChevronLeft className="size-3.5" strokeWidth={2.2} />}
        </button>

        <div className="flex min-h-16 items-center gap-[11px] px-[18px] pt-5 pb-[22px]">
          <div className="flex size-8 flex-shrink-0 items-center justify-center rounded-[9px] bg-gradient-to-br from-[#2563eb] to-[#1e40af] shadow-[0_2px_8px_rgba(37,99,235,.35)]">
            <Truck className="size-[18px] text-white" strokeWidth={2} />
          </div>
          <span className={cn("truncate text-[17px] font-extrabold tracking-tight text-white", labelClass)}>
            Fleetline
          </span>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5 px-3">
          {navItems.map((item) => {
            const active = item.to !== undefined && item.to === pathname
            const itemClassName = cn(
              "flex items-center gap-3 rounded-[9px] px-3 py-2.5 font-semibold transition-colors",
              railJustifyNav,
              active
                ? "bg-[rgba(37,99,235,.16)] text-white shadow-[inset_2px_0_0_#2563eb]"
                : "text-[#9aa6b8] hover:bg-white/[.06] hover:text-[#e2e8f0]"
            )

            if (item.to) {
              return (
                <Link key={item.label} to={item.to} onClick={onClose} className={itemClassName}>
                  <item.icon className="size-[18px] flex-shrink-0" strokeWidth={1.8} />
                  <span className={cn("truncate text-sm", labelClass)}>{item.label}</span>
                </Link>
              )
            }

            return (
              <a
                key={item.label}
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  onPlaceholderClick(item.label)
                  onClose()
                }}
                className={itemClassName}
              >
                <item.icon className="size-[18px] flex-shrink-0" strokeWidth={1.8} />
                <span className={cn("truncate text-sm", labelClass)}>{item.label}</span>
              </a>
            )
          })}
        </nav>

        <div className={cn("mt-2 flex items-center gap-[11px] border-t border-white/[.07] px-[18px] py-[14px]", railJustify)}>
          <div className="flex size-8 flex-shrink-0 items-center justify-center rounded-full bg-[#334155] text-[13px] font-bold text-[#cbd5e1]">
            DM
          </div>
          <div className={labelBlockClass}>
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
