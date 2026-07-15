import { Router } from "express"
import type { Prisma } from "@prisma/client"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"
import { BadRequestError, NotFoundError } from "../middleware/errorHandler.js"
import { validateBody } from "../middleware/validate.js"
import { requirePermission } from "../middleware/auth.js"
import { resolvePoint } from "../lib/geocoding.js"
import { createVehicleSchema, updateVehicleSchema, vehicleStatusSchema, vehicleTypeSchema } from "../schemas/vehicle.js"

export const vehiclesRouter = Router()

const vehicleInclude = { driver: { select: { id: true, name: true } }, maintHistory: { orderBy: { date: "desc" as const } } }

vehiclesRouter.get(
  "/",
  requirePermission("fleet", "view"),
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1)
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 20))
    const { search } = req.query
    const status = vehicleStatusSchema.safeParse(req.query.status)
    const type = vehicleTypeSchema.safeParse(req.query.type)

    const where: Prisma.VehicleWhereInput = { organizationId: req.user!.organizationId }
    if (status.success) where.status = status.data
    if (type.success) where.type = type.data
    if (typeof search === "string" && search.trim()) {
      where.OR = [
        { regNo: { contains: search, mode: "insensitive" } },
        { make: { contains: search, mode: "insensitive" } },
        { model: { contains: search, mode: "insensitive" } },
      ]
    }

    const [items, total] = await Promise.all([
      prisma.vehicle.findMany({
        where,
        include: vehicleInclude,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.vehicle.count({ where }),
    ])

    res.json({ items, page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) })
  })
)

vehiclesRouter.get(
  "/:id",
  requirePermission("fleet", "view"),
  asyncHandler(async (req, res) => {
    const vehicle = await prisma.vehicle.findFirst({
      where: { id: req.params.id, organizationId: req.user!.organizationId },
      include: vehicleInclude,
    })
    if (!vehicle) throw new NotFoundError("Vehicle", req.params.id)
    res.json(vehicle)
  })
)

vehiclesRouter.post(
  "/",
  requirePermission("fleet", "create"),
  validateBody(createVehicleSchema),
  asyncHandler(async (req, res) => {
    const geo = await resolvePoint(req.body.location, req.body.locationLat, req.body.locationLng)
    const vehicle = await prisma.vehicle.create({
      data: { ...req.body, organizationId: req.user!.organizationId, locationLat: geo.lat, locationLng: geo.lng },
      include: vehicleInclude,
    })
    res.status(201).json(vehicle)
  })
)

vehiclesRouter.put(
  "/:id",
  requirePermission("fleet", "edit"),
  validateBody(updateVehicleSchema),
  asyncHandler(async (req, res) => {
    const exists = await prisma.vehicle.findFirst({ where: { id: req.params.id, organizationId: req.user!.organizationId }, select: { id: true } })
    if (!exists) throw new NotFoundError("Vehicle", req.params.id)

    // Deactivating a vehicle mid-trip would leave Trip Tracking showing it still en route
    // while Fleet marks it out of service — block it until the trip is delivered.
    if (req.body.status === "inactive") {
      const activeTrip = await prisma.trip.findFirst({ where: { vehicleId: req.params.id, milestone: { not: "delivered" } }, select: { id: true } })
      if (activeTrip) throw new BadRequestError("This vehicle has an active trip — it can't be deactivated until the trip is delivered")
    }

    const data: Prisma.VehicleUpdateInput = { ...req.body }
    if (typeof req.body.location === "string") {
      const geo = await resolvePoint(req.body.location, req.body.locationLat, req.body.locationLng)
      data.locationLat = geo.lat
      data.locationLng = geo.lng
    }

    const vehicle = await prisma.vehicle.update({ where: { id: req.params.id }, data, include: vehicleInclude })
    res.json(vehicle)
  })
)

vehiclesRouter.delete(
  "/:id",
  requirePermission("fleet", "delete"),
  asyncHandler(async (req, res) => {
    const exists = await prisma.vehicle.findFirst({ where: { id: req.params.id, organizationId: req.user!.organizationId }, select: { id: true } })
    if (!exists) throw new NotFoundError("Vehicle", req.params.id)

    await prisma.vehicle.delete({ where: { id: req.params.id } })
    res.status(204).send()
  })
)
