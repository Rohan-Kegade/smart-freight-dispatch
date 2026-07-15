import { z } from "zod"
import { vehicleTypeSchema } from "./vehicle.js"

export const requestStatusSchema = z.enum(["draft", "pending", "scheduled", "inprogress", "completed", "cancelled"])
export const requestPrioritySchema = z.enum(["standard", "urgent", "critical"])
export const cargoCategorySchema = z.enum(["Perishable", "Fragile", "Hazmat", "Liquid", "ODC", "StandardDry", "Livestock"])
export const deliveryModeSchema = z.enum(["fixed", "flexible"])
export const requestFrequencySchema = z.enum(["daily", "weekly", "custom"])
export const weightUnitSchema = z.enum(["kg", "tons"])
export const volumeUnitSchema = z.enum(["cbm", "ft"])

const isoDate = z.coerce.date()

export const createRequestSchema = z.object({
  status: requestStatusSchema.default("pending"),
  priority: requestPrioritySchema.default("standard"),

  clientId: z.string().trim().min(1, "Client is required"),
  clientName: z.string().trim().min(1, "Client name is required"),
  contactPerson: z.string().trim().min(1, "Contact person is required"),
  phone: z.string().trim().min(1, "Phone is required"),

  category: cargoCategorySchema,
  categories: z.array(z.string()).default([]),

  cargoDesc: z.string().trim().min(1, "Cargo description is required"),
  specialNotes: z.string().nullish(),

  weight: z.number().positive("Weight must be greater than 0"),
  weightUnit: weightUnitSchema.default("kg"),
  volume: z.number().positive().nullish(),
  volumeUnit: volumeUnitSchema.default("cbm"),

  origin: z.string().trim().min(1, "Pickup location is required"),
  originLat: z.number().nullish(),
  originLng: z.number().nullish(),
  dest: z.string().trim().min(1, "Drop location is required"),
  destLat: z.number().nullish(),
  destLng: z.number().nullish(),
  pickup: isoDate,

  deliveryMode: deliveryModeSchema.default("fixed"),
  deliveryWindow: z.string().nullish(),
  deliveryDT: isoDate.nullish(),

  prefVehicleType: vehicleTypeSchema.nullish(),
  prefDriverName: z.string().nullish(),

  budget: z.number().positive().nullish(),
  rate: z.number().positive().nullish(),

  recurring: z.boolean().default(false),
  frequency: requestFrequencySchema.nullish(),
})

export const updateRequestSchema = createRequestSchema.partial()

export type CreateRequestInput = z.infer<typeof createRequestSchema>
export type UpdateRequestInput = z.infer<typeof updateRequestSchema>

export const parseRequestTextSchema = z.object({
  text: z.string().trim().min(1, "Enter or dictate the request first").max(4000, "Request text is too long"),
})

export type ParseRequestTextInput = z.infer<typeof parseRequestTextSchema>

export const transcribeAudioSchema = z.object({
  audio: z.string().trim().min(1, "No audio recorded"),
  mimeType: z.string().trim().min(1),
})

export type TranscribeAudioInput = z.infer<typeof transcribeAudioSchema>

export const confirmMatchSchema = z.object({
  vehicleId: z.string().trim().min(1),
  driverId: z.string().trim().min(1),
  scoreSnapshot: z.record(z.string(), z.unknown()),
  cost: z.number().nonnegative(),
  isOverride: z.boolean().default(false),
  overrideReason: z.string().nullish(),
})

export type ConfirmMatchInput = z.infer<typeof confirmMatchSchema>
