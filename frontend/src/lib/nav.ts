import { Calendar, LayoutGrid, List, MapPin, Truck, User, Users, type LucideIcon } from "lucide-react"

export interface NavItem {
  label: string
  icon: LucideIcon
  iconColor: string
  to?: string
}

export const navItems: NavItem[] = [
  { label: "Dashboard", icon: LayoutGrid, iconColor: "#2563eb", to: "/" },
  { label: "Requests", icon: List, iconColor: "#d97706", to: "/requests" },
  { label: "Fleet", icon: Truck, iconColor: "#059669", to: "/fleet" },
  { label: "Drivers", icon: User, iconColor: "#7c3aed", to: "/drivers" },
  { label: "Scheduled Routes", icon: Calendar, iconColor: "#e11d48", to: "/schedule" },
  { label: "Trip Tracking", icon: MapPin, iconColor: "#0891b2" },
  { label: "Clients", icon: Users, iconColor: "#ea580c" },
]
