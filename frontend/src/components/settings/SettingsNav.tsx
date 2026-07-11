import { Link } from "react-router-dom"
import { Building2, Bell, Plug, ShieldCheck, SlidersHorizontal, UserCircle, UsersRound, Wrench } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { selfServiceSettingsTabs, type SettingsTabKey } from "@/types/settings"

interface SettingsNavItem {
  key: SettingsTabKey
  label: string
  icon: typeof Building2
  iconColor: string
}

const items: SettingsNavItem[] = [
  { key: "profile", label: "My Profile", icon: UserCircle, iconColor: "#db2777" },
  { key: "company", label: "Company Profile", icon: Building2, iconColor: "var(--status-blue-dot)" },
  { key: "users", label: "Users & Roles", icon: UsersRound, iconColor: "#7c3aed" },
  { key: "matching", label: "Matching Engine", icon: SlidersHorizontal, iconColor: "#0891b2" },
  { key: "notifications", label: "Notifications & Templates", icon: Bell, iconColor: "var(--status-amber-dot)" },
  { key: "compliance", label: "Compliance & Thresholds", icon: ShieldCheck, iconColor: "#059669" },
  { key: "integrations", label: "Integrations", icon: Plug, iconColor: "#0369a1" },
  { key: "preferences", label: "General Preferences", icon: Wrench, iconColor: "#ea580c" },
]

interface SettingsNavProps {
  active: SettingsTabKey
  canViewOrgSettings: boolean
}

export function SettingsNav({ active, canViewOrgSettings }: SettingsNavProps) {
  const { t } = useTranslation("settings")
  const visibleItems = canViewOrgSettings ? items : items.filter((item) => selfServiceSettingsTabs.includes(item.key))
  return (
    <nav className="flex flex-shrink-0 gap-1 overflow-x-auto lg:w-[248px] lg:flex-col lg:overflow-visible">
      {visibleItems.map((item) => {
        const isActive = item.key === active
        return (
          <Link
            key={item.key}
            to={`/settings/${item.key}`}
            className={cn(
              "flex flex-shrink-0 items-center gap-2.5 rounded-[10px] px-3.5 py-2.5 text-[13.5px] font-semibold whitespace-nowrap transition-colors",
              isActive ? "bg-[var(--status-blue-bg)] text-[var(--status-blue-fg)]" : "text-[var(--text-muted)] hover:bg-[var(--surface-page)] hover:text-[var(--text-heading)]"
            )}
          >
            <item.icon
              className="size-[17px] flex-shrink-0"
              strokeWidth={1.8}
              style={{ color: item.iconColor }}
            />
            {t(item.label)}
          </Link>
        )
      })}
    </nav>
  )
}
