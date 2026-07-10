import { Router } from "express"
import { z } from "zod"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"
import { NotFoundError } from "../middleware/errorHandler.js"
import { validateBody } from "../middleware/validate.js"
import { requireAuth, requirePermission } from "../middleware/auth.js"
import { emptyPermissions, toJsonInput, SUPER_ADMIN_ROLE_NAME } from "../lib/permissions.js"
import { createRoleSchema, updateRoleSchema } from "../schemas/role.js"

export const rolesRouter = Router()

rolesRouter.get(
  "/",
  requireAuth,
  requirePermission("settings", "view"),
  asyncHandler(async (req, res) => {
    const roles = await prisma.role.findMany({
      where: { organizationId: req.user!.organizationId },
      orderBy: { createdAt: "asc" },
    })
    res.json({ items: roles })
  })
)

rolesRouter.post(
  "/",
  requireAuth,
  requirePermission("settings", "create"),
  validateBody(createRoleSchema),
  asyncHandler(async (req, res) => {
    const { name, description } = req.body as z.infer<typeof createRoleSchema>

    const existing = await prisma.role.findFirst({
      where: { organizationId: req.user!.organizationId, name: { equals: name, mode: "insensitive" } },
    })
    if (existing) {
      res.status(409).json({ error: "conflict", message: `A role named "${name}" already exists` })
      return
    }

    const role = await prisma.role.create({
      data: {
        organizationId: req.user!.organizationId,
        name,
        description,
        isSystemRole: false,
        permissions: toJsonInput(emptyPermissions()),
      },
    })
    res.status(201).json(role)
  })
)

rolesRouter.patch(
  "/:id",
  requireAuth,
  requirePermission("settings", "edit"),
  validateBody(updateRoleSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.role.findFirst({ where: { id: req.params.id, organizationId: req.user!.organizationId } })
    if (!existing) throw new NotFoundError("Role", req.params.id)
    if (existing.name === SUPER_ADMIN_ROLE_NAME) {
      res.status(400).json({ error: "immutable_role", message: "Super Admin has full access by design and its permissions can't be changed." })
      return
    }

    const patch = req.body as z.infer<typeof updateRoleSchema>
    const updated = await prisma.role.update({
      where: { id: existing.id },
      data: { description: patch.description, permissions: patch.permissions ? toJsonInput(patch.permissions) : undefined },
    })
    res.json(updated)
  })
)

rolesRouter.delete(
  "/:id",
  requireAuth,
  requirePermission("settings", "delete"),
  asyncHandler(async (req, res) => {
    const existing = await prisma.role.findFirst({ where: { id: req.params.id, organizationId: req.user!.organizationId } })
    if (!existing) throw new NotFoundError("Role", req.params.id)
    if (existing.isSystemRole) {
      res.status(400).json({ error: "system_role", message: "Built-in roles can't be deleted." })
      return
    }

    const usersOnRole = await prisma.user.count({ where: { roleId: existing.id } })
    if (usersOnRole > 0) {
      res.status(400).json({ error: "role_in_use", message: "Reassign users off this role before deleting it." })
      return
    }

    await prisma.role.delete({ where: { id: existing.id } })
    res.status(204).end()
  })
)
