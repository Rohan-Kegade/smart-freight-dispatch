import { z } from "zod"
import { PERMISSION_MODULES } from "../lib/permissions.js"

const modulePermissionsSchema = z.object({
  view: z.boolean(),
  create: z.boolean(),
  edit: z.boolean(),
  delete: z.boolean(),
})

export const permissionMatrixSchema = z.object(
  Object.fromEntries(PERMISSION_MODULES.map((m) => [m, modulePermissionsSchema])) as Record<(typeof PERMISSION_MODULES)[number], typeof modulePermissionsSchema>
)

export const createRoleSchema = z.object({
  name: z.string().trim().min(1, "Role name is required"),
  description: z.string().trim().optional().default(""),
})

export const updateRoleSchema = z.object({
  description: z.string().trim().optional(),
  permissions: permissionMatrixSchema.optional(),
})
