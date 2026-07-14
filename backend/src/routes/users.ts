import { Router } from "express"
import { z } from "zod"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"
import { NotFoundError } from "../middleware/errorHandler.js"
import { validateBody } from "../middleware/validate.js"
import { requireAuth, requirePermission } from "../middleware/auth.js"
import { hashPassword, signAuthToken, signPurposeToken, verifyToken, type PurposeTokenPayload } from "../lib/auth.js"
import { DRIVER_ROLE_NAME, SUPER_ADMIN_ROLE_NAME, emptyPermissions, toJsonInput } from "../lib/permissions.js"
import { resolvePermissions, serializeUser } from "../lib/serializeUser.js"
import { acceptInviteSchema, inviteUserSchema, updateUserSchema, updateUserStatusSchema } from "../schemas/user.js"

export const usersRouter = Router()

/** Never a valid bcrypt hash — an invited user can't log in until accept-invite replaces this. */
const INVITE_PLACEHOLDER_HASH = "invite-pending"

async function countActiveSuperAdmins(organizationId: string, excludingUserId?: string): Promise<number> {
  return prisma.user.count({
    where: {
      organizationId,
      status: "active",
      id: excludingUserId ? { not: excludingUserId } : undefined,
      role: { name: SUPER_ADMIN_ROLE_NAME, isSystemRole: true },
    },
  })
}

usersRouter.get(
  "/",
  requireAuth,
  requirePermission("settings", "view"),
  asyncHandler(async (req, res) => {
    const users = await prisma.user.findMany({
      where: { organizationId: req.user!.organizationId },
      include: { role: true },
      orderBy: { createdAt: "asc" },
    })
    res.json({ items: users.map((u) => serializeUser(u, u.role)) })
  })
)

usersRouter.post(
  "/invite",
  requireAuth,
  requirePermission("settings", "create"),
  validateBody(inviteUserSchema),
  asyncHandler(async (req, res) => {
    const { name, email, roleId: submittedRoleId, driverId } = req.body as z.infer<typeof inviteUserSchema>
    const organizationId = req.user!.organizationId

    let roleId = submittedRoleId ?? undefined

    if (driverId) {
      const driver = await prisma.driver.findFirst({ where: { id: driverId, organizationId } })
      if (!driver) throw new NotFoundError("Driver", driverId)
      const alreadyLinked = await prisma.user.findUnique({ where: { driverId } })
      if (alreadyLinked) {
        res.status(409).json({ error: "conflict", message: "This driver already has a portal account." })
        return
      }

      const driverRole = await prisma.role.upsert({
        where: { organizationId_name: { organizationId, name: DRIVER_ROLE_NAME } },
        update: {},
        create: {
          organizationId,
          name: DRIVER_ROLE_NAME,
          description: "Self-service driver portal access — no dispatcher module permissions.",
          isSystemRole: true,
          permissions: toJsonInput(emptyPermissions()),
        },
      })
      roleId = driverRole.id
    }

    if (!roleId) throw new NotFoundError("Role", "")
    const role = await prisma.role.findFirst({ where: { id: roleId, organizationId } })
    if (!role) throw new NotFoundError("Role", roleId)

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } })
    if (existing) {
      res.status(409).json({ error: "conflict", message: "A user with this email already exists." })
      return
    }

    const user = await prisma.user.create({
      data: {
        organizationId,
        name,
        email: email.toLowerCase(),
        passwordHash: INVITE_PLACEHOLDER_HASH,
        roleId,
        driverId: driverId ?? undefined,
        status: "invited",
      },
    })

    const token = signPurposeToken(user.id, "invite", "7d")
    const inviteUrl = `${process.env.FRONTEND_URL ?? "http://localhost:5173"}/accept-invite?token=${token}`
    res.status(201).json({ user: serializeUser(user, role), inviteUrl })
  })
)

usersRouter.post(
  "/accept-invite",
  validateBody(acceptInviteSchema),
  asyncHandler(async (req, res) => {
    const { token, password } = req.body as z.infer<typeof acceptInviteSchema>

    let payload: PurposeTokenPayload
    try {
      payload = verifyToken<PurposeTokenPayload>(token)
    } catch {
      res.status(400).json({ error: "invalid_token", message: "This invite link is invalid or has expired." })
      return
    }
    if (payload.purpose !== "invite") {
      res.status(400).json({ error: "invalid_token", message: "This invite link is invalid or has expired." })
      return
    }

    const user = await prisma.user.findUnique({ where: { id: payload.sub }, include: { role: true } })
    if (!user || user.status !== "invited") {
      res.status(400).json({ error: "invalid_token", message: "This invite has already been used or is no longer valid." })
      return
    }

    const passwordHash = await hashPassword(password)
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, status: "active", lastLogin: new Date() },
    })

    const sessionToken = signAuthToken(updated.id)
    res.json({ user: serializeUser(updated, user.role), permissions: resolvePermissions(user.role), token: sessionToken })
  })
)

usersRouter.patch(
  "/:id",
  requireAuth,
  requirePermission("settings", "edit"),
  validateBody(updateUserSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.user.findFirst({ where: { id: req.params.id, organizationId: req.user!.organizationId } })
    if (!existing) throw new NotFoundError("User", req.params.id)

    const patch = req.body as z.infer<typeof updateUserSchema>
    if (patch.roleId) {
      const role = await prisma.role.findFirst({ where: { id: patch.roleId, organizationId: req.user!.organizationId } })
      if (!role) throw new NotFoundError("Role", patch.roleId)
    }
    if (
      patch.roleId &&
      patch.roleId !== existing.roleId &&
      existing.status === "active" &&
      (await prisma.role.findUnique({ where: { id: existing.roleId } }))?.name === SUPER_ADMIN_ROLE_NAME &&
      (await countActiveSuperAdmins(req.user!.organizationId, existing.id)) === 0
    ) {
      res.status(400).json({ error: "last_super_admin", message: "Can't reassign the last active Super Admin — promote another user first." })
      return
    }

    const updated = await prisma.user.update({
      where: { id: existing.id },
      data: { name: patch.name, email: patch.email?.toLowerCase(), roleId: patch.roleId },
      include: { role: true },
    })
    res.json(serializeUser(updated, updated.role))
  })
)

usersRouter.patch(
  "/:id/status",
  requireAuth,
  requirePermission("settings", "edit"),
  validateBody(updateUserStatusSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.user.findFirst({ where: { id: req.params.id, organizationId: req.user!.organizationId }, include: { role: true } })
    if (!existing) throw new NotFoundError("User", req.params.id)

    const { status } = req.body as z.infer<typeof updateUserStatusSchema>
    if (
      status !== "active" &&
      existing.status === "active" &&
      existing.role.name === SUPER_ADMIN_ROLE_NAME &&
      (await countActiveSuperAdmins(req.user!.organizationId, existing.id)) === 0
    ) {
      res.status(400).json({ error: "last_super_admin", message: "Can't deactivate the last active Super Admin — promote another user first." })
      return
    }

    const updated = await prisma.user.update({ where: { id: existing.id }, data: { status }, include: { role: true } })
    res.json(serializeUser(updated, updated.role))
  })
)

usersRouter.delete(
  "/:id",
  requireAuth,
  requirePermission("settings", "delete"),
  asyncHandler(async (req, res) => {
    const existing = await prisma.user.findFirst({ where: { id: req.params.id, organizationId: req.user!.organizationId }, include: { role: true } })
    if (!existing) throw new NotFoundError("User", req.params.id)

    if (existing.id === req.user!.id) {
      res.status(400).json({ error: "self_delete", message: "You can't delete your own account." })
      return
    }

    if (
      existing.status === "active" &&
      existing.role.name === SUPER_ADMIN_ROLE_NAME &&
      (await countActiveSuperAdmins(req.user!.organizationId, existing.id)) === 0
    ) {
      res.status(400).json({ error: "last_super_admin", message: "Can't delete the last active Super Admin — promote another user first." })
      return
    }

    // These relations require a User (decidedByUserId / createdByUserId have no cascade/set-null),
    // so a hard delete would otherwise fail on the FK constraint — surface a clear reason instead.
    const [routeCount, decisionCount] = await Promise.all([
      prisma.scheduledRoute.count({ where: { createdByUserId: existing.id } }),
      prisma.matchDecision.count({ where: { decidedByUserId: existing.id } }),
    ])
    if (routeCount > 0 || decisionCount > 0) {
      res.status(400).json({ error: "user_has_activity", message: "This user has activity on record (routes created or match decisions made) — deactivate them instead of deleting." })
      return
    }

    await prisma.user.delete({ where: { id: existing.id } })
    res.status(204).end()
  })
)
