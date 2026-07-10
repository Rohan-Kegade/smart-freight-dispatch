import { z } from "zod"

export const tripExceptionTypeSchema = z.enum(["delay", "breakdown", "unresponsive", "deviation", "complaint", "other"])
export const tripExceptionSeveritySchema = z.enum(["warning", "critical"])

export const createTripExceptionSchema = z.object({
  tripId: z.string().trim().min(1, "Trip is required"),
  type: tripExceptionTypeSchema,
  severity: tripExceptionSeveritySchema,
  description: z.string().trim().min(1, "Description is required"),
})

export const resolveTripExceptionSchema = z.object({
  status: z.literal("resolved"),
})

export type CreateTripExceptionInput = z.infer<typeof createTripExceptionSchema>
