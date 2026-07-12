import type { Prisma } from "@prisma/client"

export const PERMISSION_MODULES = ["requests", "matching", "fleet", "drivers", "clients", "scheduledRoutes", "tripTracking", "settings"] as const

export type PermissionModule = (typeof PERMISSION_MODULES)[number]

export interface ModulePermissions {
  view: boolean
  create: boolean
  edit: boolean
  delete: boolean
}

export type PermissionMatrix = Record<PermissionModule, ModulePermissions>

export const SUPER_ADMIN_ROLE_NAME = "Super Admin"
export const DRIVER_ROLE_NAME = "Driver"

function perms(view: boolean, create: boolean, edit: boolean, del: boolean): ModulePermissions {
  return { view, create, edit, delete: del }
}

export function allModules(fn: (m: PermissionModule) => ModulePermissions): PermissionMatrix {
  const out = {} as PermissionMatrix
  for (const m of PERMISSION_MODULES) out[m] = fn(m)
  return out
}

export function fullPermissions(): PermissionMatrix {
  return allModules(() => perms(true, true, true, true))
}

export function emptyPermissions(): PermissionMatrix {
  return allModules(() => perms(false, false, false, false))
}

/** Prisma's Json input type wants an index signature ModulePermissions doesn't have —
 * this is a type-only cast, the runtime value is unchanged. */
export function toJsonInput(matrix: PermissionMatrix): Prisma.InputJsonValue {
  return matrix as unknown as Prisma.InputJsonValue
}

export function isPermissionMatrix(value: unknown): value is PermissionMatrix {
  if (!value || typeof value !== "object") return false
  const v = value as Record<string, unknown>
  return PERMISSION_MODULES.every((m) => {
    const mod = v[m] as Record<string, unknown> | undefined
    return !!mod && ["view", "create", "edit", "delete"].every((k) => typeof mod[k] === "boolean")
  })
}
