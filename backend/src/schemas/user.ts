import { z } from "zod"

export const inviteUserSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required"),
    email: z.string().trim().email("Enter a valid email address"),
    // Required unless driverId is set — inviting a driver to the portal auto-assigns the
    // org's "Driver" role instead (see routes/users.ts).
    roleId: z.string().trim().min(1).nullish(),
    driverId: z.string().trim().min(1).nullish(),
  })
  .refine((v) => !!v.roleId || !!v.driverId, { message: "Role is required", path: ["roleId"] })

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

// Self-service — a user editing their own profile, not an admin editing someone else's
// (no roleId here; role changes stay admin-only via PATCH /api/users/:id).
export const updateMyProfileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").optional(),
  email: z.string().trim().email("Enter a valid email address").optional(),
  avatarUrl: z.string().optional(),
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "Must be at least 8 characters").regex(/[0-9]/, "Must include at least one number"),
})
