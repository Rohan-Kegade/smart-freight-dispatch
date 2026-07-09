import { z } from "zod"

export const driverStatusSchema = z.enum(["idle", "onduty", "onleave", "inactive"])
export const employmentTypeSchema = z.enum(["Full-time", "Contract", "Part-time"])
export const shiftPreferenceSchema = z.enum(["Day", "Night", "Rotating", "Flexible"])
export const licenseClassSchema = z.enum(["LMV", "HMV"])

const isoDate = z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).nullish()

export const createDriverSchema = z.object({
  organizationId: z.string().trim().min(1, "Organization is required"),
  name: z.string().trim().min(1, "Driver name is required"),
  empId: z.string().trim().min(1, "Employee ID is required"),
  phone: z.string().trim().min(1, "Phone number is required"),
  status: driverStatusSchema.default("idle"),
  employmentType: employmentTypeSchema.default("Full-time"),
  depot: z.string().trim().min(1, "Depot is required"),
  emergency: z.string().nullish(),
  address: z.string().nullish(),
  doj: isoDate,

  classes: z.array(licenseClassSchema).default([]),

  licenseNo: z.string().nullish(),
  authority: z.string().nullish(),
  licenseExpiry: isoDate,
  hazmatExpiry: isoDate,
  refrigeratedExpiry: isoDate,
  oversizedExpiry: isoDate,
  defensiveExpiry: isoDate,

  dutyToday: z.number().nonnegative().default(0),
  dutyWeek: z.number().nonnegative().default(0),
  shiftPref: shiftPreferenceSchema.default("Day"),
  rating: z.number().min(0).max(5).default(0),
})

export const updateDriverSchema = createDriverSchema.partial()

export type CreateDriverInput = z.infer<typeof createDriverSchema>
export type UpdateDriverInput = z.infer<typeof updateDriverSchema>
