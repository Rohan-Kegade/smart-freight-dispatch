import { z } from "zod"

export const vehicleTypeSchema = z.enum(["mini", "flatbed", "reefer", "container", "van"])
export const vehicleStatusSchema = z.enum(["idle", "ontrip", "maintenance", "inactive"])
export const ownershipSchema = z.enum(["Owned", "Leased", "Contracted"])
export const permitTypeSchema = z.enum(["National", "State", "Route"])

const isoDate = z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).nullish()

export const createVehicleSchema = z.object({
  organizationId: z.string().trim().min(1, "Organization is required"),
  regNo: z.string().trim().min(1, "Registration number is required"),
  type: vehicleTypeSchema,
  status: vehicleStatusSchema.default("idle"),
  make: z.string().trim().default(""),
  model: z.string().trim().default(""),
  year: z.number().int().min(1990).max(2100),
  ownership: ownershipSchema.default("Owned"),

  maxWeight: z.number().positive("Max weight must be greater than 0"),
  maxVolume: z.number().nonnegative().default(0),
  length: z.number().positive().nullish(),
  width: z.number().positive().nullish(),
  height: z.number().positive().nullish(),
  cargo: z.array(z.string()).default([]),
  tailLift: z.boolean().default(false),
  gps: z.boolean().default(true),
  tempRange: z.string().nullish(),

  location: z.string().trim().min(1, "Location is required"),
  driverId: z.string().nullish(),

  rcExpiry: isoDate,
  insPolicy: z.string().nullish(),
  insExpiry: isoDate,
  fitnessExpiry: isoDate,
  permitType: permitTypeSchema.default("National"),
  permitExpiry: isoDate,
  pucExpiry: isoDate,
  lastServiceDate: isoDate,
  lastOdo: z.number().int().nonnegative().nullish(),
  nextServiceDate: isoDate,
  nextKm: z.number().int().nonnegative().nullish(),
})

export const updateVehicleSchema = createVehicleSchema.partial()

export type CreateVehicleInput = z.infer<typeof createVehicleSchema>
export type UpdateVehicleInput = z.infer<typeof updateVehicleSchema>
