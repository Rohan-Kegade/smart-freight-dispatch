import type { VehicleType } from "@/types/vehicle"

export type Milestone = "pickup" | "transit" | "drop" | "delivered"

export interface Trip {
  id: string
  client: string
  vehicle: string
  driver: string
  initials: string
  phone: string
  type: VehicleType
  origin: string
  dest: string
  milestone: Milestone
  plannedEta: string
  curEta: string
  deltaMin: number
  updateMin: number
  cargo: string
}

export type ExceptionType = "delay" | "breakdown" | "unresponsive" | "deviation" | "complaint" | "other"

export type ExceptionSeverity = "warning" | "critical"

export type ExceptionStatus = "open" | "resolved"

export interface TripException {
  id: string
  tripId: string
  client: string
  vehicle: string
  driver: string
  type: ExceptionType
  sev: ExceptionSeverity
  description: string
  suggestion: string
  raisedMin: number
  status: ExceptionStatus
  resolvedMin?: number
}

export type TrackingTab = "active" | "exceptions"

export type MilestoneFilter = "all" | "pickup" | "transit" | "drop"

export type PunctualityFilter = "all" | "ontime" | "delayed"

export type ExceptionStatusFilter = "open" | "resolved" | "all"

export interface UpdateModalState {
  tripId: string
  target: Milestone
  timestamp: string
  note: string
  recipient: string
  pod: boolean
}

export interface FlagModalState {
  tripId: string
  type: ExceptionType
  sev: ExceptionSeverity
  desc: string
}
