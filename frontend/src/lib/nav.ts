import { Bell, Calendar, CalendarClock, FilePlus2, LayoutGrid, List, MapPin, Repeat, ScanSearch, Truck, User, Users, type LucideIcon } from "lucide-react"
import type { PermissionModule } from "@/types/settings"

export interface NavItem {
  label: string
  icon: LucideIcon
  iconColor: string
  to?: string
  /** Gates visibility by the current role's `view` permission on this module. Omit for pages every authenticated user can reach (Dashboard, Notifications). */
  module?: PermissionModule
}

export interface NavGroup {
  heading?: string
  items: NavItem[]
}

export const navGroups: NavGroup[] = [
  {
    items: [
      { label: "Dashboard", icon: LayoutGrid, iconColor: "var(--status-blue-dot)", to: "/dashboard" },
      { label: "Notifications", icon: Bell, iconColor: "var(--status-red-dot)", to: "/notifications" },
    ],
  },
  {
    heading: "Requests",
    items: [
      { label: "New Request", icon: FilePlus2, iconColor: "var(--status-amber-dot)", to: "/requests/new", module: "requests" },
      { label: "Requests", icon: List, iconColor: "var(--status-amber-dot)", to: "/requests", module: "requests" },
    ],
  },
  {
    heading: "Operations",
    items: [
      { label: "Match Engine", icon: ScanSearch, iconColor: "#4f46e5", to: "/match", module: "matching" },
      { label: "Trip Tracking", icon: MapPin, iconColor: "#0891b2", to: "/tracking", module: "tripTracking" },
    ],
  },
  {
    heading: "Master Data",
    items: [
      { label: "Fleet", icon: Truck, iconColor: "#059669", to: "/fleet", module: "fleet" },
      { label: "Drivers", icon: User, iconColor: "#7c3aed", to: "/drivers", module: "drivers" },
      { label: "Clients", icon: Users, iconColor: "#ea580c", to: "/clients", module: "clients" },
      { label: "Contracts", icon: Repeat, iconColor: "#0369a1", to: "/recurring-routes", module: "scheduledRoutes" },
    ],
  },
  {
    heading: "Charts",
    items: [
      { label: "Driver", icon: CalendarClock, iconColor: "#0d9488", to: "/driver-schedule", module: "drivers" },
      { label: "Vehicle", icon: Calendar, iconColor: "#e11d48", to: "/schedule", module: "fleet" },
    ],
  },
]

export const navItems: NavItem[] = navGroups.flatMap((g) => g.items)
