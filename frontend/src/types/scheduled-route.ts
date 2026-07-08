import type { CargoCategory } from "@/types/request"
import type { VolumeUnit, WeightUnit } from "@/types/transport-request"
import type { VehicleType } from "@/types/vehicle"

export type ScheduledRouteStatus = "active" | "paused" | "ended"

export type RecurrencePattern = "daily" | "weekly" | "custom-days"

export type DayOfWeek = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun"

export interface GeoPoint {
  address: string
  lat: number
  lng: number
}

export interface CargoDetails {
  cargoType: string
  categories: CargoCategory[]
  weight: number
  weightUnit: WeightUnit
  volume: number
  volumeUnit: VolumeUnit
  specialHandlingNotes: string
}

export interface Recurrence {
  pattern: RecurrencePattern
  daysOfWeek: DayOfWeek[]
  startDate: string
  endDate: string | null
  departureTime: string
  estimatedDurationMinutes: number
}

export interface DefaultAssignment {
  defaultVehicleId: string | null
  defaultDriverId: string | null
  fallbackVehicleType: VehicleType | null
}

export type RateBasis = "perTrip" | "perKm"

export interface RateInfo {
  basis: RateBasis
  rate: number
  isOverride: boolean
}

export type ExceptionType = "skip" | "substitute-vehicle" | "substitute-driver" | "reschedule"

export interface RouteException {
  id: string
  date: string
  type: ExceptionType
  substituteVehicleId?: string
  substituteDriverId?: string
  newDepartureTime?: string
  reason: string
}

export interface ScheduledRoute {
  id: string
  routeName: string
  clientId: string
  status: ScheduledRouteStatus
  origin: GeoPoint
  destination: GeoPoint
  cargoDetails: CargoDetails
  recurrence: Recurrence
  defaultAssignment: DefaultAssignment
  rateInfo: RateInfo
  exceptions: RouteException[]
  generationHorizonDays: number
  createdAt: string
  updatedAt: string
  createdBy: string
}

export type InstanceStatus = "scheduled" | "intransit" | "completed" | "delayed" | "cancelled"

export interface RouteInstance {
  id: string
  scheduledRouteId: string
  date: string
  departureTime: string
  estimatedArrival: string
  assignedVehicleId: string | null
  assignedDriverId: string | null
  status: InstanceStatus
  appliedException: RouteException | null
}

// Flattened, string-typed editable form — mirrors the ClientForm/VehicleForm convention.
export interface ScheduledRouteForm {
  id: string | null
  routeName: string
  clientId: string
  status: ScheduledRouteStatus
  originAddress: string
  destAddress: string
  cargoType: string
  categories: CargoCategory[]
  weight: string
  weightUnit: WeightUnit
  volume: string
  volumeUnit: VolumeUnit
  specialHandlingNotes: string
  pattern: RecurrencePattern
  daysOfWeek: DayOfWeek[]
  startDate: string
  hasEndDate: boolean
  endDate: string
  departureTime: string
  estimatedDurationMinutes: string
  defaultVehicleId: string
  defaultDriverId: string
  fallbackVehicleType: VehicleType | ""
  rateBasis: RateBasis
  rate: string
  rateIsOverride: boolean
  generationHorizonDays: string
}

export type ScheduledRouteDrawerTab = "info" | "recurrence" | "rate" | "exceptions" | "instances"
