import type { NextFunction, Request, Response } from "express"
import { prisma } from "../lib/prisma.js"
import { verifyToken, type SessionTokenPayload } from "../lib/auth.js"
import { SUPER_ADMIN_ROLE_NAME, isPermissionMatrix, type ModulePermissions, type PermissionMatrix, type PermissionModule } from "../lib/permissions.js"

export interface AuthUser {
  id: string
  organizationId: string
  roleId: string
  roleName: string
  isSystemRole: boolean
  permissions: PermissionMatrix
  driverId: string | null
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined
  if (!token) {
    res.status(401).json({ error: "unauthorized", message: "Missing or invalid Authorization header" })
    return
  }

  let payload: SessionTokenPayload
  try {
    payload = verifyToken<SessionTokenPayload>(token)
  } catch {
    res.status(401).json({ error: "unauthorized", message: "Invalid or expired token" })
    return
  }
  if (payload.purpose !== "session") {
    res.status(401).json({ error: "unauthorized", message: "Invalid token" })
    return
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub }, include: { role: true } })
  if (!user || user.status !== "active") {
    res.status(401).json({ error: "unauthorized", message: "Account is not active" })
    return
  }

  const permissions = isPermissionMatrix(user.role.permissions)
    ? user.role.permissions
    : ({} as PermissionMatrix)

  req.user = {
    id: user.id,
    organizationId: user.organizationId,
    roleId: user.roleId,
    roleName: user.role.name,
    isSystemRole: user.role.isSystemRole,
    permissions,
    driverId: user.driverId,
  }
  next()
}

/** Gates the driver-portal self-service routes to accounts linked to a driver record. */
export function requireDriver(req: Request, res: Response, next: NextFunction) {
  if (!req.user?.driverId) {
    res.status(403).json({ error: "forbidden", message: "This account isn't linked to a driver profile." })
    return
  }
  next()
}

export function requirePermission(module: PermissionModule, action: keyof ModulePermissions) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user
    if (!user) {
      res.status(401).json({ error: "unauthorized", message: "Missing or invalid Authorization header" })
      return
    }
    if (user.isSystemRole && user.roleName === SUPER_ADMIN_ROLE_NAME) {
      next()
      return
    }
    if (user.permissions[module]?.[action]) {
      next()
      return
    }
    res.status(403).json({ error: "forbidden", message: "Your role doesn't have permission to do this" })
  }
}
