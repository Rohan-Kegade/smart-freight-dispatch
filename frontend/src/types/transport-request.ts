import type { RequestPriority } from "@/types/request"
import type { WeightUnit } from "@/types/common"

export type { WeightUnit } from "@/types/common"

export type RequestMode = "ai" | "manual"

export type MicState = "idle" | "recording" | "transcribing"

export type VolumeUnit = "cbm" | "ft"

export type DeliveryMode = "fixed" | "flexible"

export type Priority = RequestPriority

export type RequestFrequency = "daily" | "weekly" | "custom"

export interface RequestForm {
  clientName: string
  contactPerson: string
  phone: string
  cargoDesc: string
  categories: string[]
  weight: string
  weightUnit: WeightUnit
  volume: string
  volumeUnit: VolumeUnit
  specialNotes: string
  pickup: string
  pickupLat: number | null
  pickupLng: number | null
  drop: string
  dropLat: number | null
  dropLng: number | null
  pickupDT: string
  deliveryDT: string
  deliveryMode: DeliveryMode
  deliveryWindow: string
  priority: Priority
  prefVehicle: string
  prefDriver: string
  budget: string
  recurring: boolean
  frequency: RequestFrequency
}

export type FieldFlags = Partial<Record<keyof RequestForm, boolean>>

export type RequestFormErrors = Partial<Record<keyof RequestForm, string>>

export type FieldState = "normal" | "ai" | "verify" | "error"
