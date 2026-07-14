export type PortalScreen = "login" | "app"

export type PortalTab = "home" | "schedule" | "history" | "notif" | "profile"

// Mirrors the backend's TripMilestone enum exactly (pickup/transit/drop/delivered) — the
// admin Trip Tracking board shares this same 4-stage model, so it isn't widened back out to
// a driver-specific 5-stage set to avoid two divergent representations of one Trip.
export type TripStage = "pickup" | "transit" | "drop" | "delivered"

export interface ActiveTrip {
  id: string
  client: string
  cargo: string
  vehicle: string
  origin: string
  dest: string
  pickupTime: string
  dropTime: string
}

export interface ScheduleTrip {
  id: string
  time: string
  dur: string
  origin: string
  dest: string
  client: string
  vehicle: string
  recurring: boolean
  pickupTime: string
  dropTime: string
  cargo: string
}

export interface ScheduleGroup {
  label: string
  trips: ScheduleTrip[]
}

export type NotificationKind = "trip" | "alert" | "msg" | "reminder"

export interface PortalNotification {
  id: string
  kind: NotificationKind
  title: string
  body: string
  time: string
  unread: boolean
}

export interface DriverCert {
  label: string
}

export interface DriverProfile {
  name: string
  initials: string
  phone: string
  license: string
  licenseClass: string
  certs: DriverCert[]
}

export type DocumentState = "green" | "amber" | "red"

export interface PortalDocument {
  name: string
  state: DocumentState
  status: string
  canRenew: boolean
}

export type IssueTypeKey = "breakdown" | "delay" | "accident" | "cargo" | "other"

export interface IssueTypeDef {
  key: IssueTypeKey
  label: string
}

export interface NextTrip {
  id: string
  when: string
  origin: string
  dest: string
  client: string
  vehicle: string
  pickupTime: string
  dropTime: string
  cargo: string
}

export interface TripDetail {
  when: string
  id: string
  origin: string
  dest: string
  pickupTime: string
  dropTime: string
  client: string
  cargo: string
  vehicle: string
  completed?: boolean
}
