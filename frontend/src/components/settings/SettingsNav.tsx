import { Link } from "react-router-dom"
import { Building2, Bell, Plug, ShieldCheck, SlidersHorizontal, UsersRound, Wrench } from "lucide-react"
import { cn } from "@/lib/utils"
import type { SettingsTabKey } from "@/types/settings"

interface SettingsNavItem {
  key: SettingsTabKey
  label: string
  icon: typeof Building2
  iconColor: string
}

const items: SettingsNavItem[] = [
  { key: "company", label: "Company Profile", icon: Building2, iconColor: "#2563eb" },
  { key: "users", label: "Users & Roles", icon: UsersRound, iconColor: "#7c3aed" },
  { key: "matching", label: "Matching Engine", icon: SlidersHorizontal, iconColor: "#0891b2" },
  { key: "notifications", label: "Notifications & Templates", icon: Bell, iconColor: "#d97706" },
  { key: "compliance", label: "Compliance & Thresholds", icon: ShieldCheck, iconColor: "#059669" },
  { key: "integrations", label: "Integrations", icon: Plug, iconColor: "#0369a1" },
  { key: "preferences", label: "General Preferences", icon: Wrench, iconColor: "#ea580c" },
]

interface SettingsNavProps {
  active: SettingsTabKey
}

export function SettingsNav({ active }: SettingsNavProps) {
  return (
    <nav className="flex flex-shrink-0 gap-1 overflow-x-auto lg:w-[248px] lg:flex-col lg:overflow-visible">
      {items.map((item) => {
        const isActive = item.key === active
        return (
          <Link
            key={item.key}
            to={`/settings/${item.key}`}
            className={cn(
              "flex flex-shrink-0 items-center gap-2.5 rounded-[10px] px-3.5 py-2.5 text-[13.5px] font-semibold whitespace-nowrap transition-colors",
              isActive ? "bg-[#eef4ff] text-[#1d4ed8]" : "text-[#64748b] hover:bg-[#f4f6f8] hover:text-[#0f172a]"
            )}
          >
            <item.icon
              className="size-[17px] flex-shrink-0"
              strokeWidth={1.8}
              style={{ color: item.iconColor }}
            />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
