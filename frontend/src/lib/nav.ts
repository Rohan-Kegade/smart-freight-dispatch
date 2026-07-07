import { Calendar, LayoutGrid, List, MapPin, Truck, User, Users, type LucideIcon } from "lucide-react"

export interface NavItem {
  label: string
  icon: LucideIcon
  to?: string
}

export const navItems: NavItem[] = [
  { label: "Dashboard", icon: LayoutGrid, to: "/" },
  { label: "Requests", icon: List },
  { label: "Fleet", icon: Truck, to: "/fleet" },
  { label: "Drivers", icon: User },
  { label: "Scheduled Routes", icon: Calendar },
  { label: "Trip Tracking", icon: MapPin },
  { label: "Clients", icon: Users },
]
