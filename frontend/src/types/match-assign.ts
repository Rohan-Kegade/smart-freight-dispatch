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
}

export interface ExcludedCandidate {
  id: string
  reason: string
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
