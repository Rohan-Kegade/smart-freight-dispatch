import type { VehicleStatus, VehicleType } from "@/types/vehicle"
import type { DriverStatus } from "@/types/driver"

/** Where a vehicle sits in the yard scene — derived from VehicleStatus (idle/inactive share the parking bay). */
export type YardZone = "parked" | "road" | "maintenance"

export interface YardVehicle {
  id: string
  regNo: string
  type: VehicleType
  status: VehicleStatus
  zone: YardZone
  driverName: string | null
  route: string | null
  eta: string | null
  delayed: boolean
  /** 0-100 position along the road path; only meaningful while zone === "road". */
  progress: number
  speed: number
  /** Parking/maintenance bay coordinates; null while zone === "road". */
  bx: number | null
  by: number | null
}

export interface YardDriver {
  id: string
  name: string
  status: DriverStatus
  vehicleId: string | null
  x: number
  y: number
}

export type YardPopoverKind = "info" | "assign" | "return"

export interface YardPopoverInfo {
  kind: "info"
  entityKind: "vehicle" | "driver"
  id: string
  px: number
  py: number
}

export interface YardPopoverAction {
  kind: "assign" | "return"
  id: string
  px: number
  py: number
}

export type YardPopover = YardPopoverInfo | YardPopoverAction

export interface YardDrag {
  kind: "vehicle" | "driver"
  id: string
  x: number
  y: number
  dx: number
  dy: number
  moved: boolean
  cx: number
  cy: number
}
