import type { VehicleType } from "@/types/vehicle"

export type BlockKind = "completed" | "transit" | "scheduled" | "maint"

export interface ScheduleBlock {
  s: number
  e: number
  kind: BlockKind
  client: string
  origin: string
  dest: string
  driver: string
  cargo: string
  recurring: boolean
  delayed: boolean
}

export interface ScheduleVehicle {
  plate: string
  type: VehicleType
  depot: string
  inactive?: boolean
  blocks: ScheduleBlock[]
}

export type CurrentStatus = "idle" | "scheduled" | "intransit" | "maintenance" | "inactive"

export type RangeMode = "today" | "2day" | "week" | "custom"

export type ZoomLevel = "hour" | "day" | "week"

export interface TimeWindow {
  startMs: number
  span: number
  endMs: number
}

export type PopoverState =
  | { kind: "block"; vehicle: ScheduleVehicle; block: ScheduleBlock; x: number; y: number }
  | { kind: "create"; vehicle: ScheduleVehicle; gapStartMs: number; gapEndMs: number; x: number; y: number }
