import { Calendar, CalendarClock, FilePlus2, LayoutGrid, List, MapPin, Repeat, ScanSearch, Truck, User, Users, type LucideIcon } from "lucide-react"

export interface NavItem {
  label: string
  icon: LucideIcon
  iconColor: string
  to?: string
}

export interface NavGroup {
  heading?: string
  items: NavItem[]
}

export const navGroups: NavGroup[] = [
  {
    items: [{ label: "Dashboard", icon: LayoutGrid, iconColor: "var(--status-blue-dot)", to: "/dashboard" }],
  },
  {
    heading: "Dispatch",
    items: [
      { label: "New Request", icon: FilePlus2, iconColor: "var(--status-amber-dot)", to: "/requests/new" },
      { label: "Requests", icon: List, iconColor: "var(--status-amber-dot)", to: "/requests" },
      { label: "Match Engine", icon: ScanSearch, iconColor: "var(--status-amber-dot)", to: "/match" },
      { label: "Trip Tracking", icon: MapPin, iconColor: "#0891b2", to: "/tracking" },
    ],
  },
  {
    heading: "Master Data",
    items: [
      { label: "Fleet", icon: Truck, iconColor: "#059669", to: "/fleet" },
      { label: "Drivers", icon: User, iconColor: "#7c3aed", to: "/drivers" },
      { label: "Clients", icon: Users, iconColor: "#ea580c", to: "/clients" },
    ],
  },
  {
    heading: "Scheduling",
    items: [
      { label: "Driver", icon: CalendarClock, iconColor: "#0d9488", to: "/driver-schedule" },
      { label: "Vehicle", icon: Calendar, iconColor: "#e11d48", to: "/schedule" },
      { label: "Recurring Routes", icon: Repeat, iconColor: "#0369a1", to: "/recurring-routes" },
    ],
  },
]

export const navItems: NavItem[] = navGroups.flatMap((g) => g.items)
