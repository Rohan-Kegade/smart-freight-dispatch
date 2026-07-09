import { z } from "zod"
import { vehicleTypeSchema } from "./vehicle.js"
import { cargoCategorySchema } from "./request.js"

export const routeStatusSchema = z.enum(["active", "paused", "ended"])
export const recurrencePatternSchema = z.enum(["daily", "weekly", "customDays"])
export const dayOfWeekSchema = z.enum(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])
export const rateBasisSchema = z.enum(["perTrip", "perKm"])
export const routeExceptionTypeSchema = z.enum(["skip", "substituteVehicle", "substituteDriver", "reschedule"])
export const weightUnitSchema = z.enum(["kg", "tons"])
export const volumeUnitSchema = z.enum(["cbm", "ft"])

const isoDate = z.coerce.date()

const geoPointSchema = z.object({
  address: z.string().trim().min(1, "Address is required"),
  lat: z.number(),
  lng: z.number(),
})

const cargoDetailsSchema = z.object({
  cargoType: z.string().trim().min(1, "Cargo type is required"),
  categories: z.array(cargoCategorySchema).default([]),
  weight: z.number().positive("Weight must be greater than 0"),
  weightUnit: weightUnitSchema.default("kg"),
  volume: z.number().nonnegative().default(0),
  volumeUnit: volumeUnitSchema.default("cbm"),
  specialHandlingNotes: z.string().nullish(),
})

const recurrenceSchema = z.object({
  pattern: recurrencePatternSchema,
  daysOfWeek: z.array(dayOfWeekSchema).default([]),
  startDate: isoDate,
  endDate: isoDate.nullish(),
  departureTime: z.string().trim().min(1, "Departure time is required"),
  estimatedDurationMinutes: z.number().int().positive("Duration must be greater than 0"),
})

const defaultAssignmentSchema = z.object({
  defaultVehicleId: z.string().nullish(),
  defaultDriverId: z.string().nullish(),
  fallbackVehicleType: vehicleTypeSchema.nullish(),
})

const rateInfoSchema = z.object({
  basis: rateBasisSchema,
  rate: z.number().nonnegative(),
  isOverride: z.boolean().default(false),
})

export const routeExceptionInputSchema = z.object({
  date: isoDate,
  type: routeExceptionTypeSchema,
  substituteVehicleId: z.string().nullish(),
  substituteDriverId: z.string().nullish(),
  newDepartureTime: z.string().trim().nullish(),
  reason: z.string().nullish(),
})

export const createScheduledRouteSchema = z.object({
  organizationId: z.string().trim().min(1, "Organization is required"),
  routeName: z.string().trim().min(1, "Route name is required"),
  clientId: z.string().trim().min(1, "Client is required"),
  status: routeStatusSchema.default("active"),
  origin: geoPointSchema,
  destination: geoPointSchema,
  cargoDetails: cargoDetailsSchema,
  recurrence: recurrenceSchema,
  defaultAssignment: defaultAssignmentSchema,
  rateInfo: rateInfoSchema,
  generationHorizonDays: z.number().int().positive().default(14),
  createdByUserId: z.string().trim().min(1, "Creator is required"),
})

export const updateScheduledRouteSchema = z.object({
  routeName: z.string().trim().min(1).optional(),
  clientId: z.string().trim().min(1).optional(),
  status: routeStatusSchema.optional(),
  origin: geoPointSchema.optional(),
  destination: geoPointSchema.optional(),
  cargoDetails: cargoDetailsSchema.optional(),
  recurrence: recurrenceSchema.optional(),
  defaultAssignment: defaultAssignmentSchema.optional(),
  rateInfo: rateInfoSchema.optional(),
  generationHorizonDays: z.number().int().positive().optional(),
})

export type CreateScheduledRouteInput = z.infer<typeof createScheduledRouteSchema>
export type UpdateScheduledRouteInput = z.infer<typeof updateScheduledRouteSchema>
export type RouteExceptionInput = z.infer<typeof routeExceptionInputSchema>
