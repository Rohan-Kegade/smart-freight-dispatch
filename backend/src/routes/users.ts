import { Router } from "express"
import { z } from "zod"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"
import { NotFoundError } from "../middleware/errorHandler.js"
import { validateBody } from "../middleware/validate.js"
import { requireAuth, requirePermission } from "../middleware/auth.js"
import { hashPassword, signAuthToken, signPurposeToken, verifyToken, type PurposeTokenPayload } from "../lib/auth.js"
import { SUPER_ADMIN_ROLE_NAME } from "../lib/permissions.js"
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
    const { name, email, roleId } = req.body as z.infer<typeof inviteUserSchema>

    const role = await prisma.role.findFirst({ where: { id: roleId, organizationId: req.user!.organizationId } })
    if (!role) throw new NotFoundError("Role", roleId)

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } })
    if (existing) {
      res.status(409).json({ error: "conflict", message: "A user with this email already exists." })
      return
    }

    const user = await prisma.user.create({
      data: {
        organizationId: req.user!.organizationId,
        name,
        email: email.toLowerCase(),
        passwordHash: INVITE_PLACEHOLDER_HASH,
        roleId,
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
