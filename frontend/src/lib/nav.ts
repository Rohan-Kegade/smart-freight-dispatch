import { Calendar, CalendarClock, FilePlus2, LayoutGrid, List, MapPin, Repeat, ScanSearch, Truck, User, Users, type LucideIcon } from "lucide-react"

export interface NavItem {
  label: string
  icon: LucideIcon
  iconColor: string
  to?: string
}

export const navItems: NavItem[] = [
  { label: "Dashboard", icon: LayoutGrid, iconColor: "#2563eb", to: "/" },
  { label: "New Request", icon: FilePlus2, iconColor: "#d97706", to: "/requests/new" },
  { label: "Requests", icon: List, iconColor: "#d97706", to: "/requests" },
  { label: "Match Engine", icon: ScanSearch, iconColor: "#d97706", to: "/match" },
  { label: "Fleet", icon: Truck, iconColor: "#059669", to: "/fleet" },
  { label: "Drivers", icon: User, iconColor: "#7c3aed", to: "/drivers" },
  { label: "Driver Schedule", icon: CalendarClock, iconColor: "#0d9488", to: "/driver-schedule" },
  { label: "Vehicle Schedule", icon: Calendar, iconColor: "#e11d48", to: "/schedule" },
  { label: "Recurring Routes", icon: Repeat, iconColor: "#0369a1", to: "/recurring-routes" },
  { label: "Trip Tracking", icon: MapPin, iconColor: "#0891b2", to: "/tracking" },
  { label: "Clients", icon: Users, iconColor: "#ea580c", to: "/clients" },
]
