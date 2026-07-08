import { Link } from "react-router-dom"
import { Building2, Bell, Plug, ShieldCheck, SlidersHorizontal, UsersRound, Wrench } from "lucide-react"
import { cn } from "@/lib/utils"
import type { SettingsTabKey } from "@/types/settings"

interface SettingsNavItem {
  key: SettingsTabKey
  label: string
  icon: typeof Building2
}

const items: SettingsNavItem[] = [
  { key: "company", label: "Company Profile", icon: Building2 },
  { key: "users", label: "Users & Roles", icon: UsersRound },
  { key: "matching", label: "Matching Engine", icon: SlidersHorizontal },
  { key: "notifications", label: "Notifications & Templates", icon: Bell },
  { key: "compliance", label: "Compliance & Thresholds", icon: ShieldCheck },
  { key: "integrations", label: "Integrations", icon: Plug },
  { key: "preferences", label: "General Preferences", icon: Wrench },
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
            <item.icon className="size-[17px] flex-shrink-0" strokeWidth={1.8} />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
