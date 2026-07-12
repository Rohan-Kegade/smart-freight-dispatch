import type { Role, User } from "@prisma/client"
import { SUPER_ADMIN_ROLE_NAME, emptyPermissions, fullPermissions, isPermissionMatrix, type PermissionMatrix } from "./permissions.js"

export interface SerializedUser {
  id: string
  name: string
  email: string
  avatarUrl: string
  role: string
  status: User["status"]
  lastLogin: string | null
  driverId: string | null
}

export function serializeUser(user: User, role: Pick<Role, "name">): SerializedUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl ?? "",
    role: role.name,
    status: user.status,
    lastLogin: user.lastLogin ? user.lastLogin.toISOString() : null,
    driverId: user.driverId,
  }
}

/** Super Admin always resolves to full access regardless of stored data — mirrors the
 * same defense-in-depth short-circuit as requirePermission(), so /me's response needs no
 * special-casing on the frontend. */
export function resolvePermissions(role: Pick<Role, "permissions" | "name" | "isSystemRole">): PermissionMatrix {
  if (role.isSystemRole && role.name === SUPER_ADMIN_ROLE_NAME) return fullPermissions()
  return isPermissionMatrix(role.permissions) ? role.permissions : emptyPermissions()
}
