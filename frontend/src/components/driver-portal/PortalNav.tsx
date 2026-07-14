import { Link } from "react-router-dom"
import { Bell, Calendar, History, Home, LogOut, Truck, User, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import type { UseDriverPortal } from "@/hooks/useDriverPortal"
import type { PortalTab } from "@/types/driver-portal"

interface NavDef {
  key: PortalTab
  label: string
  icon: LucideIcon
}

const NAV_DEFS: NavDef[] = [
  { key: "home", label: "Home", icon: Home },
  { key: "schedule", label: "Schedule", icon: Calendar },
  { key: "history", label: "History", icon: History },
  { key: "notif", label: "Alerts", icon: Bell },
  { key: "profile", label: "Profile", icon: User },
]

interface PortalSidebarProps {
  dp: UseDriverPortal
}

export function PortalSidebar({ dp }: PortalSidebarProps) {
  return (
    <aside className="sticky top-0 hidden h-screen w-[240px] flex-shrink-0 flex-col bg-[#101725] text-[#cbd3e0] min-[900px]:flex">
      <Link to="/" className="flex items-center gap-2.75 px-[18px] py-[22px] text-white">
        <div className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563eb] to-[#1e40af]">
          <Truck className="size-[18px] text-white" strokeWidth={2} />
        </div>
        <span className="text-[17px] font-extrabold tracking-tight">Fleetline</span>
      </Link>

      <div className="flex flex-1 flex-col gap-1 px-3 py-2">
        {NAV_DEFS.map((n) => {
          const active = dp.tab === n.key
          return (
            <button
              key={n.key}
              onClick={() => dp.setTab(n.key)}
              className={cn(
                "flex items-center gap-3 rounded-[10px] border-none px-[13px] py-2.75 text-left text-[14.5px] font-bold",
                active ? "bg-[rgba(37,99,235,.16)] text-white shadow-[inset_2px_0_0_#2563eb]" : "bg-transparent text-[#9aa6b8] hover:bg-white/[.06] hover:text-[#e2e8f0]"
              )}
            >
              <n.icon className="size-[19px] flex-shrink-0" strokeWidth={active ? 2.2 : 1.9} />
              <span className="flex-1">{n.label}</span>
              {n.key === "notif" && dp.unreadCount > 0 && (
                <span className="min-w-[20px] rounded-full bg-[#dc2626] px-[7px] py-px text-center text-[11px] font-bold text-white">{dp.unreadCount}</span>
              )}
            </button>
          )
        })}
      </div>

      <button
        onClick={dp.onLogout}
        className="m-3.5 flex items-center gap-2.5 rounded-[10px] border-none bg-transparent px-[13px] py-2.75 text-sm font-bold text-[#8b96a5] hover:bg-white/[.06] hover:text-[#e2e8f0]"
      >
        <LogOut className="size-[18px]" strokeWidth={1.9} />
        Log out
      </button>
    </aside>
  )
}

interface PortalTabBarProps {
  dp: UseDriverPortal
}

export function PortalTabBar({ dp }: PortalTabBarProps) {
  return (
    <nav
      className="fixed right-0 bottom-0 left-0 z-[60] flex bg-white px-1 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] shadow-[0_-2px_12px_rgba(16,24,40,.06)] min-[900px]:hidden"
      style={{ borderTop: "1px solid #e6e9ee" }}
    >
      {NAV_DEFS.map((n) => {
        const active = dp.tab === n.key
        return (
          <button
            key={n.key}
            onClick={() => dp.setTab(n.key)}
            className={cn("flex flex-1 flex-col items-center gap-0.75 border-none bg-transparent px-1 py-2.25", active ? "text-[#2563eb]" : "text-[#98a2b3]")}
          >
            <div className="relative">
              <n.icon className="size-[22px]" strokeWidth={active ? 2.2 : 1.9} />
              {n.key === "notif" && dp.unreadCount > 0 && (
                <span className="absolute -top-1.25 -right-2.25 flex h-[15px] min-w-[15px] items-center justify-center rounded-full border-2 border-white bg-[#dc2626] px-1 text-[9.5px] font-bold text-white">
                  {dp.unreadCount}
                </span>
              )}
            </div>
            <span className="text-[11px] font-bold">{n.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
