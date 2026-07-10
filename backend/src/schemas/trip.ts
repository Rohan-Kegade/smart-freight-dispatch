import { z } from "zod"

export const tripMilestoneSchema = z.enum(["pickup", "transit", "drop", "delivered"])

export const updateTripMilestoneSchema = z.object({
  milestone: tripMilestoneSchema,
})

export type UpdateTripMilestoneInput = z.infer<typeof updateTripMilestoneSchema>
