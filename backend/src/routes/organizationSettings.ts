import { Router } from "express"
import { z } from "zod"
import { asyncHandler } from "../lib/asyncHandler.js"
import { requirePermission } from "../middleware/auth.js"
import { validateBody } from "../middleware/validate.js"
import { getMatchingConfig, updateMatchingConfig } from "../lib/orgSettings.js"

export const organizationSettingsRouter = Router()

const weightsSchema = z.object({
  proximity: z.number(),
  capacityFit: z.number(),
  cargoCompatibility: z.number(),
  certificationMatch: z.number(),
  costMargin: z.number(),
  vehicleIdleTime: z.number(),
  dutyHoursBuffer: z.number(),
})

const matchingConfigSchema = z.object({
  weights: weightsSchema.partial().optional(),
  hardConstraints: z
    .object({
      blockExpiredDocuments: z.boolean(),
      blockDutyHourExceeded: z.boolean(),
      blockCargoMismatch: z.boolean(),
    })
    .partial()
    .optional(),
  recommendationCount: z.number().int().positive().optional(),
})

organizationSettingsRouter.get(
  "/matching",
  requirePermission("settings", "view"),
  asyncHandler(async (req, res) => {
    const config = await getMatchingConfig(req.user!.organizationId)
    res.json(config)
  })
)

organizationSettingsRouter.put(
  "/matching",
  requirePermission("settings", "edit"),
  validateBody(matchingConfigSchema),
  asyncHandler(async (req, res) => {
    const config = await updateMatchingConfig(req.user!.organizationId, req.body)
    res.json(config)
  })
)
