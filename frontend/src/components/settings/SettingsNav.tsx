import { Link } from "react-router-dom"
import { Building2, Bell, ChevronLeft, ChevronRight, Plug, Settings, ShieldCheck, SlidersHorizontal, UserCircle, UsersRound, Wrench } from "lucide-react"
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
  collapsed: boolean
  onToggleCollapsed: () => void
}

export function SettingsNav({ active, canViewOrgSettings, collapsed, onToggleCollapsed }: SettingsNavProps) {
  const { t } = useTranslation("settings")
  const { t: tc } = useTranslation("common")
  const visibleItems = canViewOrgSettings ? items : items.filter((item) => selfServiceSettingsTabs.includes(item.key))
  return (
    <nav
      className={cn(
        "flex flex-shrink-0 gap-1 overflow-x-auto transition-[width] duration-200 ease-out lg:flex-col lg:overflow-visible",
        collapsed ? "lg:w-[52px]" : "lg:w-[248px]"
      )}
    >
      <div className={cn("hidden lg:mb-1 lg:flex", collapsed ? "flex-col items-center gap-1.5" : "items-center justify-between gap-2")}>
        {collapsed ? (
          <Settings className="size-[18px] flex-shrink-0" strokeWidth={1.8} style={{ color: "var(--status-grey-dot)" }} />
        ) : (
          <span className="truncate pl-1 text-[10.5px] font-bold tracking-[.09em] text-[var(--text-subtle)] uppercase">{tc("settings")}</span>
        )}
        <button
          onClick={onToggleCollapsed}
          title={collapsed ? t("expandNav") : t("collapseNav")}
          className="flex size-7 flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-muted)] shadow-sm transition-colors hover:border-[var(--status-blue-dot)] hover:text-[var(--status-blue-dot)]"
        >
          {collapsed ? <ChevronRight className="size-3.5" strokeWidth={2.2} /> : <ChevronLeft className="size-3.5" strokeWidth={2.2} />}
        </button>
      </div>
      {visibleItems.map((item) => {
        const isActive = item.key === active
        return (
          <Link
            key={item.key}
            to={`/settings/${item.key}`}
            title={collapsed ? t(item.label) : undefined}
            className={cn(
              "flex flex-shrink-0 items-center gap-2.5 rounded-[10px] px-3.5 py-2.5 text-[13.5px] font-semibold whitespace-nowrap transition-colors",
              collapsed && "lg:justify-center lg:px-0",
              isActive ? "bg-[var(--status-blue-bg)] text-[var(--status-blue-fg)]" : "text-[var(--text-muted)] hover:bg-[var(--surface-page)] hover:text-[var(--text-heading)]"
            )}
          >
            <item.icon
              className="size-[17px] flex-shrink-0"
              strokeWidth={1.8}
              style={{ color: item.iconColor }}
            />
            <span className={cn(collapsed && "lg:hidden")}>{t(item.label)}</span>
          </Link>
        )
      })}
    </nav>
  )
}
