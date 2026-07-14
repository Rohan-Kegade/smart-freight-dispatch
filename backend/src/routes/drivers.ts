import { Router } from "express"
import type { Prisma } from "@prisma/client"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"
import { BadRequestError, NotFoundError } from "../middleware/errorHandler.js"
import { validateBody } from "../middleware/validate.js"
import { requirePermission } from "../middleware/auth.js"
import { createDriverSchema, driverStatusSchema, updateDriverSchema } from "../schemas/driver.js"

export const driversRouter = Router()

const driverInclude = {
  vehicles: { select: { regNo: true } },
  leave: true,
  user: { select: { id: true, email: true, status: true } },
} satisfies Prisma.DriverInclude

driversRouter.get(
  "/",
  requirePermission("drivers", "view"),
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1)
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 20))
    const { search } = req.query
    const status = driverStatusSchema.safeParse(req.query.status)

    const where: Prisma.DriverWhereInput = { organizationId: req.user!.organizationId }
    if (status.success) where.status = status.data
    if (typeof search === "string" && search.trim()) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { empId: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
      ]
    }

    const [items, total] = await Promise.all([
      prisma.driver.findMany({
        where,
        include: driverInclude,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.driver.count({ where }),
    ])

    res.json({ items, page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) })
  })
)

driversRouter.get(
  "/:id",
  requirePermission("drivers", "view"),
  asyncHandler(async (req, res) => {
    const driver = await prisma.driver.findFirst({
      where: { id: req.params.id, organizationId: req.user!.organizationId },
      include: driverInclude,
    })
    if (!driver) throw new NotFoundError("Driver", req.params.id)
    res.json(driver)
  })
)

driversRouter.post(
  "/",
  requirePermission("drivers", "create"),
  validateBody(createDriverSchema),
  asyncHandler(async (req, res) => {
    const driver = await prisma.driver.create({ data: { ...req.body, organizationId: req.user!.organizationId }, include: driverInclude })
    res.status(201).json(driver)
  })
)

driversRouter.put(
  "/:id",
  requirePermission("drivers", "edit"),
  validateBody(updateDriverSchema),
  asyncHandler(async (req, res) => {
    const exists = await prisma.driver.findFirst({ where: { id: req.params.id, organizationId: req.user!.organizationId }, select: { id: true } })
    if (!exists) throw new NotFoundError("Driver", req.params.id)

    // A driver on an active trip has no legitimate manual "return to yard" escape hatch the way
    // vehicles do in Fleet Yard, so any status change away from onduty here — not just to
    // inactive, e.g. also On-Leave via the edit drawer's status dropdown — is blocked outright.
    if (req.body.status && req.body.status !== "onduty") {
      const activeTrip = await prisma.trip.findFirst({ where: { driverId: req.params.id, milestone: { not: "delivered" } }, select: { id: true } })
      if (activeTrip) throw new BadRequestError("This driver has an active trip — their status can't be changed until the trip is delivered")
    }

    const driver = await prisma.driver.update({ where: { id: req.params.id }, data: req.body, include: driverInclude })
    res.json(driver)
  })
)

driversRouter.delete(
  "/:id",
  requirePermission("drivers", "delete"),
  asyncHandler(async (req, res) => {
    const exists = await prisma.driver.findFirst({ where: { id: req.params.id, organizationId: req.user!.organizationId }, select: { id: true } })
    if (!exists) throw new NotFoundError("Driver", req.params.id)

    await prisma.driver.delete({ where: { id: req.params.id } })
    res.status(204).send()
  })
)
