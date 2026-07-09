import type {
  ActiveTrip,
  DriverProfile,
  IssueTypeDef,
  NextTrip,
  PortalDocument,
  PortalNotification,
  ScheduleGroup,
} from "@/types/driver-portal"

export const driverProfile: DriverProfile = {
  name: "Ganesh Kale",
  initials: "GK",
  phone: "+91 98204 55120",
  license: "MH0420190004521",
  licenseClass: "HMV / Trailer",
  certs: [{ label: "Cold-chain" }, { label: "Hazmat" }, { label: "8 yrs exp" }],
}

export const initialActiveTrip: ActiveTrip = {
  id: "REQ-1037",
  client: "CONCOR",
  cargo: "Export 40ft container",
  vehicle: "MH-20-EF-9012",
  origin: "Pune",
  dest: "JNPT",
  pickupTime: "11:30",
  dropTime: "15:05",
}

export const nextTrip: NextTrip = {
  id: "REQ-1054",
  when: "Tomorrow · 06:00",
  origin: "JNPT",
  dest: "Nagpur",
  client: "DP World",
  vehicle: "MH-12-NP-5566",
  pickupTime: "06:00",
  dropTime: "15:00",
  cargo: "40ft high-cube",
}

export const scheduleGroups: ScheduleGroup[] = [
  {
    label: "Today",
    trips: [
      { id: "REQ-1037", time: "11:30", dur: "~5h", origin: "Pune", dest: "JNPT", client: "CONCOR", vehicle: "MH-20-EF-9012", recurring: false, pickupTime: "11:30", dropTime: "15:05", cargo: "Export 40ft container" },
      { id: "REQ-1063", time: "18:30", dur: "~2h", origin: "Pune", dest: "Hinjewadi", client: "Porter", vehicle: "MH-02-JK-7788", recurring: false, pickupTime: "18:30", dropTime: "20:30", cargo: "General cargo" },
    ],
  },
  {
    label: "Tomorrow",
    trips: [
      { id: "REQ-1054", time: "06:00", dur: "~9h", origin: "JNPT", dest: "Nagpur", client: "DP World", vehicle: "MH-12-NP-5566", recurring: false, pickupTime: "06:00", dropTime: "15:00", cargo: "40ft high-cube" },
    ],
  },
  {
    label: "Fri, 11 Jul",
    trips: [
      { id: "REQ-1071", time: "08:00", dur: "~3h", origin: "Pune", dest: "Mumbai", client: "Amul Dairy", vehicle: "MH-14-QR-9900", recurring: true, pickupTime: "08:00", dropTime: "11:00", cargo: "Chilled dairy" },
      { id: "REQ-1072", time: "15:00", dur: "~4h", origin: "Mumbai", dest: "Nashik", client: "L&T", vehicle: "MH-12-AB-1234", recurring: false, pickupTime: "15:00", dropTime: "19:00", cargo: "Precast beams" },
    ],
  },
]

export const initialNotifications: PortalNotification[] = [
  { id: "n1", kind: "trip", title: "New trip assigned", body: "REQ-1057 · Thane → Surat, pickup today 22:00. Hazmat container.", time: "8 min ago", unread: true },
  { id: "n2", kind: "alert", title: "License expiring soon", body: "Your driving license expires in 12 days. Please upload a renewal.", time: "2 hours ago", unread: true },
  { id: "n3", kind: "msg", title: "Message from dispatch", body: "“Please confirm you’ve loaded the reefer at correct temp before departing.”", time: "3 hours ago", unread: true },
  { id: "n4", kind: "reminder", title: "Rest break reminder", body: "You’ve driven 4h 30m. A 30-min break is due within the hour.", time: "Yesterday", unread: false },
  { id: "n5", kind: "trip", title: "Trip completed", body: "REQ-1035 · Pune → Pimpri marked delivered. Nice work!", time: "Yesterday", unread: false },
]

export const documents: PortalDocument[] = [
  { name: "Driving license", state: "amber", status: "Expires in 12 days · renew soon", canRenew: true },
  { name: "Vehicle insurance", state: "green", status: "Valid until Mar 2027", canRenew: false },
  { name: "Medical certificate", state: "green", status: "Valid until Nov 2026", canRenew: false },
]

export const issueTypeDefs: IssueTypeDef[] = [
  { key: "breakdown", label: "Breakdown" },
  { key: "delay", label: "Delay" },
  { key: "accident", label: "Accident" },
  { key: "cargo", label: "Cargo issue" },
  { key: "other", label: "Other" },
]

export const STAGES = ["assigned", "departed", "transit", "arrived", "delivered"] as const

export const STAGE_LABEL: Record<(typeof STAGES)[number], string> = {
  assigned: "Assigned",
  departed: "Departed",
  transit: "In-Transit",
  arrived: "Arrived at Drop",
  delivered: "Delivered",
}

export const NEXT_ACTION: Partial<Record<(typeof STAGES)[number], string>> = {
  assigned: "Start Trip",
  departed: "Mark In-Transit",
  transit: "Mark Arrived at Drop",
  arrived: "Mark Delivered",
}
