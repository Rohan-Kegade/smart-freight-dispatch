import { z } from "zod"

const passwordSchema = z.string().min(8, "Must be at least 8 characters").regex(/[0-9]/, "Must include at least one number")

// The signup form's size field has a legitimate "Not sure yet" (empty) option — the DB's
// OrgSize column has no null/unset state, so an empty selection is accepted here and mapped
// to a default in the signup route rather than forcing the UI to require an answer.
export const orgSizeSchema = z.enum(["1-10", "11-50", "51-200", "200+", ""])

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
})

export const signupSchema = z.object({
  companyName: z.string().trim().min(1, "Company name is required"),
  industry: z.string().trim().min(1, "Industry is required"),
  size: orgSizeSchema,
  country: z.string().trim().min(1, "Country is required"),
  fullName: z.string().trim().min(1, "Full name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().optional().default(""),
  password: passwordSchema,
})

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
})

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token is required"),
  password: passwordSchema,
})
