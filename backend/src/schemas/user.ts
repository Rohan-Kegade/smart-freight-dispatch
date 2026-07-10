import { z } from "zod"

export const inviteUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  roleId: z.string().trim().min(1, "Role is required"),
})

export const acceptInviteSchema = z.object({
  token: z.string().min(1, "Token is required"),
  password: z.string().min(8, "Must be at least 8 characters").regex(/[0-9]/, "Must include at least one number"),
})

export const updateUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required").optional(),
  email: z.string().trim().email("Enter a valid email address").optional(),
  roleId: z.string().trim().min(1, "Role is required").optional(),
})

export const updateUserStatusSchema = z.object({
  status: z.enum(["active", "inactive"]),
})
