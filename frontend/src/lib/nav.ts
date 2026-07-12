import { Bell, Calendar, CalendarClock, FilePlus2, LayoutGrid, List, MapPin, Repeat, Truck, User, Users, Warehouse, type LucideIcon } from "lucide-react"
import type { PermissionModule } from "@/types/settings"

export interface NavItem {
  /** Translation key in the "nav" namespace — render with t(labelKey, { ns: "nav" }). */
  labelKey: string
  icon: LucideIcon
  iconColor: string
  to?: string
  /** Gates visibility by the current role's `view` permission on this module. Omit for pages every authenticated user can reach (Dashboard, Notifications). */
  module?: PermissionModule
}

export interface NavGroup {
  headingKey?: string
  items: NavItem[]
}

export const navGroups: NavGroup[] = [
  {
    items: [
      { labelKey: "dashboard", icon: LayoutGrid, iconColor: "var(--status-blue-dot)", to: "/dashboard" },
      { labelKey: "notifications", icon: Bell, iconColor: "var(--status-red-dot)", to: "/notifications" },
    ],
  },
  {
    headingKey: "sectionRequests",
    items: [
      { labelKey: "newRequest", icon: FilePlus2, iconColor: "var(--status-amber-dot)", to: "/requests/new", module: "requests" },
      { labelKey: "requests", icon: List, iconColor: "var(--status-amber-dot)", to: "/requests", module: "requests" },
    ],
  },
  {
    headingKey: "sectionOperations",
    items: [
      { labelKey: "tripTracking", icon: MapPin, iconColor: "#0891b2", to: "/tracking", module: "tripTracking" },
      { labelKey: "fleetYard", icon: Warehouse, iconColor: "#0284c7", to: "/fleet-yard", module: "fleet" },
    ],
  },
  {
    headingKey: "sectionMasterData",
    items: [
      { labelKey: "fleet", icon: Truck, iconColor: "#059669", to: "/fleet", module: "fleet" },
      { labelKey: "drivers", icon: User, iconColor: "#7c3aed", to: "/drivers", module: "drivers" },
      { labelKey: "clients", icon: Users, iconColor: "#ea580c", to: "/clients", module: "clients" },
      { labelKey: "contracts", icon: Repeat, iconColor: "#0369a1", to: "/recurring-routes", module: "scheduledRoutes" },
    ],
  },
  {
    headingKey: "sectionCharts",
    items: [
      { labelKey: "driverChart", icon: CalendarClock, iconColor: "#0d9488", to: "/driver-schedule", module: "drivers" },
      { labelKey: "vehicleChart", icon: Calendar, iconColor: "#e11d48", to: "/schedule", module: "fleet" },
    ],
  },
]

export const navItems: NavItem[] = navGroups.flatMap((g) => g.items)
