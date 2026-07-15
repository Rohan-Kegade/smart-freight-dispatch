import type { MatchingWeightKey } from "@/types/settings"
import type { VehicleType } from "@/types/vehicle"

export interface MatchWarning {
  level: "amber" | "red"
  label: string
}

/** Per-factor scores (0-100) that Settings → Matching Engine's weights are applied against to produce `score`. */
export type MatchFactorScores = Record<MatchingWeightKey, number>

export interface MatchRecommendation {
  id: string
  driverId: string
  rank: number
  score: number
  factors: MatchFactorScores
  plate: string
  type: VehicleType
  typeName: string
  capacity: string
  driver: string
  initials: string
  certs: string[]
  slot: string
  slotFit: [number, number, number, number]
  explanation: string
  cost: number
  quoted: number
  breakdown: [string, string][]
  warnings: MatchWarning[]
  driverMeta: string
  confidenceNote: string
  slotNote: string
  specs: [string, string][]
  lat: number | null
  lng: number | null
  distanceKm: number
}

export interface ExcludedCandidate {
  id: string
  reason: string
}

export interface RequestSummary {
  reqId: string
  client: string
  contact: string
  phone: string
  cargo: string
  cargoShort: string
  weight: string
  volume: string
  pickup: string
  drop: string
  distance: string
  pickupTime: string
  deliverBy: string
  quoted: string
  notes: string
  categories: string[]
  originLat: number | null
  originLng: number | null
  destLat: number | null
  destLng: number | null
  routeGeometry: [number, number][] | null
}

export type SortKey = "best" | "price" | "margin" | "soonest"

export type PanelTab = "map" | "why"

export type ModalStage = "confirm" | "done"

export interface OverrideForm {
  type: string
  vehicle: string
  driver: string
  reason: string
}

export interface SelectedAssignment {
  plate: string
  typeName: string
  driver: string
  slot: string
  cost: string
  margin: string
  marginColor: string
  isOverride: boolean
  overrideReason?: string
  typeIcon: VehicleType | null
}
