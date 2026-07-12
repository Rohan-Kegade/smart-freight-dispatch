import { z } from "zod"

export const updateMyDriverProfileSchema = z.object({
  phone: z.string().trim().min(1, "Phone number is required").optional(),
  emergency: z.string().nullish(),
})

export const updateAvailabilitySchema = z.object({
  status: z.enum(["idle", "onduty", "onleave"]),
})

export const deliveryProofSchema = z.object({
  recipientName: z.string().trim().min(1, "Recipient name is required"),
  notes: z.string().nullish(),
  photoUrl: z.string().nullish(),
})

export const issueReportTypeSchema = z.enum(["breakdown", "delay", "accident", "cargo", "other"])

export const issueReportSchema = z.object({
  type: issueReportTypeSchema,
  description: z.string().trim().min(1, "A short description is required"),
  photoUrl: z.string().nullish(),
})

export const uploadDocumentSchema = z.object({
  name: z.string().trim().min(1, "Document name is required"),
  expiryDate: z.coerce.date().nullish(),
  fileUrl: z.string().nullish(),
})

export type UpdateMyDriverProfileInput = z.infer<typeof updateMyDriverProfileSchema>
export type UpdateAvailabilityInput = z.infer<typeof updateAvailabilitySchema>
export type DeliveryProofInput = z.infer<typeof deliveryProofSchema>
export type IssueReportInput = z.infer<typeof issueReportSchema>
export type UploadDocumentInput = z.infer<typeof uploadDocumentSchema>
