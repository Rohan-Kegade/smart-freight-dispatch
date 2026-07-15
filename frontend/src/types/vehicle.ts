export type { ComplianceStatus } from "@/types/common"

export type VehicleType = "mini" | "flatbed" | "reefer" | "container" | "van"

export type VehicleStatus = "idle" | "ontrip" | "maintenance" | "inactive"

export type Ownership = "Owned" | "Leased" | "Contracted"

export type PermitType = "National" | "State" | "Route"

export interface MaintenanceRecord {
  date: string
  type: string
  notes: string
  cost: string
}

export interface TripRecord {
  date: string
  route: string
  driver: string
  distance: string
  status: "Completed" | "Delayed"
}

export interface UtilStats {
  trips: number
  km: number
  idleDays: number
}

export interface Vehicle {
  id: string
  regNo: string
  type: VehicleType
  status: VehicleStatus
  make: string
  model: string
  year: number
  ownership: Ownership
  maxWeight: number
  maxVolume: number
  l: string
  w: string
  h: string
  cargo: string[]
  tailLift: boolean
  gps: boolean
  tempRange: string
  location: string
  locationLat: number | null
  locationLng: number | null
  driver: string | null
  rcExpiry: string
  insPolicy: string
  insExpiry: string
  fitnessExpiry: string
  permitType: PermitType
  permitExpiry: string
  pucExpiry: string
  lastServiceDate: string
  lastOdo: number
  nextServiceDate: string
  nextKm: number
  maintHistory: MaintenanceRecord[]
  trips: TripRecord[]
  util: UtilStats
}

export interface VehicleForm {
  id: string | null
  regNo: string
  type: VehicleType
  make: string
  model: string
  year: string
  ownership: Ownership
  maxWeight: string
  maxVolume: string
  l: string
  w: string
  h: string
  cargo: string[]
  tailLift: boolean
  gps: boolean
  tempRange: string
  location: string
  locationLat: number | null
  locationLng: number | null
  status: VehicleStatus
  driver: string | null
  rcExpiry: string
  insPolicy: string
  insExpiry: string
  fitnessExpiry: string
  permitType: PermitType
  permitExpiry: string
  pucExpiry: string
  lastServiceDate: string
  lastOdo: string
  nextServiceDate: string
  nextKm: string
  maintHistory: MaintenanceRecord[]
  trips: TripRecord[]
  util: UtilStats
}

export type ViewMode = "table" | "grid"

export type DrawerMode = "add" | "edit"

export type DrawerTab = "basic" | "compliance" | "maint" | "assign"
