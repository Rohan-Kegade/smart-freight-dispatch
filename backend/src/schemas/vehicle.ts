import { z } from "zod"

export const vehicleTypeSchema = z.enum(["mini", "flatbed", "reefer", "container", "van"])
export const vehicleStatusSchema = z.enum(["idle", "ontrip", "maintenance", "inactive"])
export const ownershipSchema = z.enum(["Owned", "Leased", "Contracted"])
export const permitTypeSchema = z.enum(["National", "State", "Route"])

const isoDate = z.coerce.date().nullish()

// The matching engine hard-blocks a vehicle the moment any of these five documents is missing or
// expired (see matchScoring.ts documentExpiredForRun, which treats a null date as expired too) —
// required on create so that class of bug can't be introduced by a new vehicle again. Explicit
// null is converted to undefined first: z.coerce.date() would otherwise coerce null to epoch 0
// rather than rejecting it, since nullish() short-circuits the coercion isoDate relies on.
function requiredIsoDate(message: string) {
  return z.preprocess((val) => (val === null ? undefined : val), z.coerce.date({ required_error: message, invalid_type_error: message }))
}

export const createVehicleSchema = z.object({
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
  locationLat: z.number().nullish(),
  locationLng: z.number().nullish(),
  driverId: z.string().nullish(),

  rcExpiry: requiredIsoDate("RC expiry is required"),
  insPolicy: z.string().nullish(),
  insExpiry: requiredIsoDate("Insurance expiry is required"),
  fitnessExpiry: requiredIsoDate("Fitness certificate expiry is required"),
  permitType: permitTypeSchema.default("National"),
  permitExpiry: requiredIsoDate("Permit expiry is required"),
  pucExpiry: requiredIsoDate("PUC expiry is required"),
  lastServiceDate: isoDate,
  lastOdo: z.number().int().nonnegative().nullish(),
  nextServiceDate: isoDate,
  nextKm: z.number().int().nonnegative().nullish(),
})

// Editing an existing vehicle must not be blocked by compliance fields left incomplete before this
// requirement existed — .partial() alone would still reject an explicit null (only undefined becomes
// optional), so these five are restored to the original nullable behavior for updates.
export const updateVehicleSchema = createVehicleSchema.partial().extend({
  rcExpiry: isoDate,
  insExpiry: isoDate,
  fitnessExpiry: isoDate,
  permitExpiry: isoDate,
  pucExpiry: isoDate,
})

export type CreateVehicleInput = z.infer<typeof createVehicleSchema>
export type UpdateVehicleInput = z.infer<typeof updateVehicleSchema>
