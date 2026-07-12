export type { ComplianceStatus } from "@/types/common"

export type DriverStatus = "idle" | "onduty" | "onleave" | "inactive"

export type LicenseClass = "LMV" | "HMV"

export type EmploymentType = "Full-time" | "Contract" | "Part-time"

export type ShiftPreference = "Day" | "Night" | "Rotating" | "Flexible"

export interface LeaveRecord {
  range: string
  reason: string
  current: boolean
}

export interface DriverTripRecord {
  date: string
  route: string
  vehicle: string
  distance: string
  onTime: boolean
  rating: string
}

export interface DriverStats {
  trips: number
  distance: number
  onTime: number
  incidents: number
}

export type DriverPortalAccountStatus = "active" | "inactive" | "invited"

export interface DriverPortalAccount {
  email: string
  status: DriverPortalAccountStatus
}

export interface Driver {
  id: string
  name: string
  initials: string
  empId: string
  phone: string
  status: DriverStatus
  employmentType: EmploymentType
  depot: string
  emergency: string
  address: string
  doj: string
  classes: LicenseClass[]
  licenseNo: string
  authority: string
  licenseExpiry: string
  hazmatExpiry: string
  refrigeratedExpiry: string
  oversizedExpiry: string
  defensiveExpiry: string
  dutyToday: number
  dutyWeek: number
  weekHrs: number[]
  shiftPref: ShiftPreference
  assignVehicle: string
  assignRoute: string
  rating: number
  leave: LeaveRecord[]
  trips: DriverTripRecord[]
  stats: DriverStats
  portalAccount: DriverPortalAccount | null
}

export type DriverForm = Omit<Driver, "id"> & { id: string | null }

export type DriverViewMode = "table" | "grid"

export type DriverDrawerMode = "add" | "edit"

export type DriverDrawerTab = "basic" | "license" | "duty" | "trips"
