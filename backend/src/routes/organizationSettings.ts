import { Router } from "express"
import { z } from "zod"
import { asyncHandler } from "../lib/asyncHandler.js"
import { requirePermission } from "../middleware/auth.js"
import { validateBody } from "../middleware/validate.js"
import { getCompanyProfile, getMatchingConfig, updateCompanyProfile, updateMatchingConfig } from "../lib/orgSettings.js"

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

const companyProfileSchema = z
  .object({
    companyName: z.string().trim().min(1),
    logoUrl: z.string(),
    registeredAddress: z.string().trim().min(1),
    gstin: z
      .string()
      .refine((v) => v === "" || /^[0-9A-Z]{15}$/.test(v), "GSTIN should be 15 alphanumeric characters"),
    contactEmail: z.string().trim().email(),
    contactPhone: z.string().trim().min(1),
    businessHoursStart: z.string(),
    businessHoursEnd: z.string(),
    timezone: z.string(),
    defaultCurrency: z.string(),
  })
  .partial()

organizationSettingsRouter.get(
  "/profile",
  requirePermission("settings", "view"),
  asyncHandler(async (req, res) => {
    const profile = await getCompanyProfile(req.user!.organizationId)
    res.json(profile)
  })
)

organizationSettingsRouter.put(
  "/profile",
  requirePermission("settings", "edit"),
  validateBody(companyProfileSchema),
  asyncHandler(async (req, res) => {
    const profile = await updateCompanyProfile(req.user!.organizationId, req.body)
    res.json(profile)
  })
)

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
