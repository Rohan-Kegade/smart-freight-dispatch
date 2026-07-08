export type LicenseClass = "LMV" | "HMV" | "Hazmat" | "Refrigerated" | "Oversized"

export type DriverBlockKind = "scheduled" | "onduty" | "completed" | "leave" | "rest"

export interface DriverBlock {
  s: number
  e: number
  kind: DriverBlockKind
  reqId?: string
  client?: string
  origin?: string
  dest?: string
  vehicle?: string
  cargo?: string
  recurring?: boolean
  delayed?: boolean
}

export interface ScheduleDriver {
  id: string
  name: string
  initials: string
  color: string
  depot: string
  classes: LicenseClass[]
  inactive?: boolean
  blocks: DriverBlock[]
}

export type DriverCurrentStatus = "idle" | "scheduled" | "onduty" | "onleave" | "inactive"

export type DriverRangeMode = "today" | "week" | "custom"

export type DriverGroupBy = "depot" | "class"

export type DriverPopoverState =
  | { kind: "block"; driver: ScheduleDriver; block: DriverBlock; x: number; y: number }
  | { kind: "slot"; driver: ScheduleDriver; gapStartMs: number; gapEndMs: number; x: number; y: number }
