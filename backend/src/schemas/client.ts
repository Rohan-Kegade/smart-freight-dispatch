import { z } from "zod"
import { vehicleTypeSchema } from "./vehicle.js"

export const clientTypeSchema = z.enum(["contracted", "adhoc"])
export const clientStatusSchema = z.enum(["active", "inactive"])

const isoDate = z.coerce.date()

export const clientContactSchema = z.object({
  name: z.string().trim().min(1, "Contact name is required"),
  designation: z.string().nullish(),
  phone: z.string().trim().min(1, "Contact phone is required"),
  email: z.string().nullish(),
})

export const rateCardEntrySchema = z.object({
  vehicleType: vehicleTypeSchema,
  zone: z.string().trim().min(1, "Zone is required"),
  ratePerKm: z.number().positive().nullish(),
  flatRate: z.number().positive().nullish(),
  effectiveFrom: isoDate,
})

export const contractSchema = z.object({
  contractStartDate: isoDate,
  contractEndDate: isoDate.nullish(),
  creditTermsDays: z.number().int().nonnegative(),
  preferredVehicleTypes: z.array(vehicleTypeSchema).default([]),
  rateCard: z.array(rateCardEntrySchema).default([]),
})

export const createClientSchema = z.object({
  organizationId: z.string().trim().min(1, "Organization is required"),
  companyName: z.string().trim().min(1, "Company name is required"),
  clientType: clientTypeSchema,
  status: clientStatusSchema.default("active"),

  primaryContactName: z.string().trim().min(1, "Primary contact name is required"),
  primaryContactDesignation: z.string().nullish(),
  primaryContactPhone: z.string().trim().min(1, "Primary contact phone is required"),
  primaryContactEmail: z.string().nullish(),

  billingAddress: z.string().trim().min(1, "Billing address is required"),
  gstin: z.string().nullish(),
  notes: z.string().nullish(),

  additionalContacts: z.array(clientContactSchema).default([]),
  contract: contractSchema.nullish(),
})

export const updateClientSchema = z.object({
  organizationId: z.string().trim().min(1).optional(),
  companyName: z.string().trim().min(1).optional(),
  clientType: clientTypeSchema.optional(),
  status: clientStatusSchema.optional(),

  primaryContactName: z.string().trim().min(1).optional(),
  primaryContactDesignation: z.string().nullish(),
  primaryContactPhone: z.string().trim().min(1).optional(),
  primaryContactEmail: z.string().nullish(),

  billingAddress: z.string().trim().min(1).optional(),
  gstin: z.string().nullish(),
  notes: z.string().nullish(),

  // Omitted entirely = leave as-is. Present (including []) = replace wholesale.
  additionalContacts: z.array(clientContactSchema).optional(),
  // Omitted = leave as-is. null = remove contract. object = replace wholesale.
  contract: contractSchema.nullable().optional(),
})

export type CreateClientInput = z.infer<typeof createClientSchema>
export type UpdateClientInput = z.infer<typeof updateClientSchema>
