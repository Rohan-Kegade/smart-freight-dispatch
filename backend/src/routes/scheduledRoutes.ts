import { Router } from "express"
import type { Prisma } from "@prisma/client"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"
import { NotFoundError } from "../middleware/errorHandler.js"
import { validateBody } from "../middleware/validate.js"
import { requirePermission } from "../middleware/auth.js"
import {
  createScheduledRouteSchema,
  recurrencePatternSchema,
  routeExceptionInputSchema,
  routeStatusSchema,
  updateScheduledRouteSchema,
  type CreateScheduledRouteInput,
  type RouteExceptionInput,
  type UpdateScheduledRouteInput,
} from "../schemas/scheduledRoute.js"

export const scheduledRoutesRouter = Router()

const scheduledRouteInclude = {
  exceptions: true,
  defaultVehicle: { select: { id: true, regNo: true } },
  defaultDriver: { select: { id: true, name: true } },
  client: { select: { id: true, companyName: true } },
  createdBy: { select: { id: true, name: true } },
} satisfies Prisma.ScheduledRouteInclude

function flattenCreate(body: CreateScheduledRouteInput, organizationId: string, createdByUserId: string) {
  return {
    organizationId,
    routeName: body.routeName,
    clientId: body.clientId,
    status: body.status,
    originAddress: body.origin.address,
    originLat: body.origin.lat,
    originLng: body.origin.lng,
    destAddress: body.destination.address,
    destLat: body.destination.lat,
    destLng: body.destination.lng,
    cargoType: body.cargoDetails.cargoType,
    cargoCategories: body.cargoDetails.categories,
    cargoWeight: body.cargoDetails.weight,
    cargoWeightUnit: body.cargoDetails.weightUnit,
    cargoVolume: body.cargoDetails.volume,
    cargoVolumeUnit: body.cargoDetails.volumeUnit,
    specialHandlingNotes: body.cargoDetails.specialHandlingNotes || null,
    recurrencePattern: body.recurrence.pattern,
    daysOfWeek: body.recurrence.daysOfWeek,
    recurrenceStartDate: body.recurrence.startDate,
    recurrenceEndDate: body.recurrence.endDate ?? null,
    departureTime: body.recurrence.departureTime,
    estimatedDurationMinutes: body.recurrence.estimatedDurationMinutes,
    defaultVehicleId: body.defaultAssignment.defaultVehicleId || null,
    defaultDriverId: body.defaultAssignment.defaultDriverId || null,
    fallbackVehicleType: body.defaultAssignment.fallbackVehicleType || null,
    rateBasis: body.rateInfo.basis,
    rate: body.rateInfo.rate,
    rateIsOverride: body.rateInfo.isOverride,
    generationHorizonDays: body.generationHorizonDays,
    createdByUserId,
  }
}

function flattenUpdate(body: UpdateScheduledRouteInput): Record<string, unknown> {
  const data: Record<string, unknown> = {}

  if (body.routeName !== undefined) data.routeName = body.routeName
  if (body.clientId !== undefined) data.clientId = body.clientId
  if (body.status !== undefined) data.status = body.status

  if (body.origin !== undefined) {
    data.originAddress = body.origin.address
    data.originLat = body.origin.lat
    data.originLng = body.origin.lng
  }
  if (body.destination !== undefined) {
    data.destAddress = body.destination.address
    data.destLat = body.destination.lat
    data.destLng = body.destination.lng
  }
  if (body.cargoDetails !== undefined) {
    data.cargoType = body.cargoDetails.cargoType
    data.cargoCategories = body.cargoDetails.categories
    data.cargoWeight = body.cargoDetails.weight
    data.cargoWeightUnit = body.cargoDetails.weightUnit
    data.cargoVolume = body.cargoDetails.volume
    data.cargoVolumeUnit = body.cargoDetails.volumeUnit
    data.specialHandlingNotes = body.cargoDetails.specialHandlingNotes || null
  }
  if (body.recurrence !== undefined) {
    data.recurrencePattern = body.recurrence.pattern
    data.daysOfWeek = body.recurrence.daysOfWeek
    data.recurrenceStartDate = body.recurrence.startDate
    data.recurrenceEndDate = body.recurrence.endDate ?? null
    data.departureTime = body.recurrence.departureTime
    data.estimatedDurationMinutes = body.recurrence.estimatedDurationMinutes
  }
  if (body.defaultAssignment !== undefined) {
    data.defaultVehicleId = body.defaultAssignment.defaultVehicleId || null
    data.defaultDriverId = body.defaultAssignment.defaultDriverId || null
    data.fallbackVehicleType = body.defaultAssignment.fallbackVehicleType || null
  }
  if (body.rateInfo !== undefined) {
    data.rateBasis = body.rateInfo.basis
    data.rate = body.rateInfo.rate
    data.rateIsOverride = body.rateInfo.isOverride
  }
  if (body.generationHorizonDays !== undefined) data.generationHorizonDays = body.generationHorizonDays

  return data
}

scheduledRoutesRouter.get(
  "/",
  requirePermission("scheduledRoutes", "view"),
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1)
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 20))
    const { search, clientId } = req.query
    const status = routeStatusSchema.safeParse(req.query.status)
    const recurrencePattern = recurrencePatternSchema.safeParse(req.query.recurrencePattern)

    const where: Prisma.ScheduledRouteWhereInput = { organizationId: req.user!.organizationId }
    if (status.success) where.status = status.data
    if (recurrencePattern.success) where.recurrencePattern = recurrencePattern.data
    if (typeof clientId === "string" && clientId.trim()) where.clientId = clientId
    if (typeof search === "string" && search.trim()) {
      where.OR = [
        { routeName: { contains: search, mode: "insensitive" } },
        { originAddress: { contains: search, mode: "insensitive" } },
        { destAddress: { contains: search, mode: "insensitive" } },
      ]
    }

    const [items, total] = await Promise.all([
      prisma.scheduledRoute.findMany({
        where,
        include: scheduledRouteInclude,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.scheduledRoute.count({ where }),
    ])

    res.json({ items, page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) })
  })
)

scheduledRoutesRouter.get(
  "/:id",
  requirePermission("scheduledRoutes", "view"),
  asyncHandler(async (req, res) => {
    const route = await prisma.scheduledRoute.findFirst({
      where: { id: req.params.id, organizationId: req.user!.organizationId },
      include: scheduledRouteInclude,
    })
    if (!route) throw new NotFoundError("ScheduledRoute", req.params.id)
    res.json(route)
  })
)

scheduledRoutesRouter.post(
  "/",
  requirePermission("scheduledRoutes", "create"),
  validateBody(createScheduledRouteSchema),
  asyncHandler(async (req, res) => {
    const route = await prisma.scheduledRoute.create({
      data: flattenCreate(req.body, req.user!.organizationId, req.user!.id),
      include: scheduledRouteInclude,
    })
    res.status(201).json(route)
  })
)

scheduledRoutesRouter.put(
  "/:id",
  requirePermission("scheduledRoutes", "edit"),
  validateBody(updateScheduledRouteSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params
    const exists = await prisma.scheduledRoute.findFirst({ where: { id, organizationId: req.user!.organizationId }, select: { id: true } })
    if (!exists) throw new NotFoundError("ScheduledRoute", id)

    const route = await prisma.scheduledRoute.update({
      where: { id },
      data: flattenUpdate(req.body),
      include: scheduledRouteInclude,
    })
    res.json(route)
  })
)

scheduledRoutesRouter.delete(
  "/:id",
  requirePermission("scheduledRoutes", "delete"),
  asyncHandler(async (req, res) => {
    const exists = await prisma.scheduledRoute.findFirst({ where: { id: req.params.id, organizationId: req.user!.organizationId }, select: { id: true } })
    if (!exists) throw new NotFoundError("ScheduledRoute", req.params.id)

    await prisma.scheduledRoute.delete({ where: { id: req.params.id } })
    res.status(204).send()
  })
)

scheduledRoutesRouter.post(
  "/:id/exceptions",
  requirePermission("scheduledRoutes", "edit"),
  validateBody(routeExceptionInputSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params
    const exists = await prisma.scheduledRoute.findFirst({ where: { id, organizationId: req.user!.organizationId }, select: { id: true } })
    if (!exists) throw new NotFoundError("ScheduledRoute", id)

    const body: RouteExceptionInput = req.body
    const dateOnly = body.date.toISOString().slice(0, 10)
    const newDepartureTime = body.newDepartureTime ? new Date(`${dateOnly}T${body.newDepartureTime}:00`) : undefined

    await prisma.$transaction([
      prisma.routeException.deleteMany({ where: { scheduledRouteId: id, date: body.date } }),
      prisma.routeException.create({
        data: {
          scheduledRouteId: id,
          date: body.date,
          type: body.type,
          substituteVehicleId: body.substituteVehicleId || null,
          substituteDriverId: body.substituteDriverId || null,
          newDepartureTime,
          reason: body.reason || null,
        },
      }),
    ])

    const route = await prisma.scheduledRoute.findUnique({ where: { id }, include: scheduledRouteInclude })
    res.status(201).json(route)
  })
)

scheduledRoutesRouter.delete(
  "/:id/exceptions/:exceptionId",
  requirePermission("scheduledRoutes", "edit"),
  asyncHandler(async (req, res) => {
    const { id, exceptionId } = req.params
    const exists = await prisma.routeException.findFirst({
      where: { id: exceptionId, scheduledRouteId: id, scheduledRoute: { organizationId: req.user!.organizationId } },
      select: { id: true },
    })
    if (!exists) throw new NotFoundError("RouteException", exceptionId)

    await prisma.routeException.delete({ where: { id: exceptionId } })

    const route = await prisma.scheduledRoute.findUnique({ where: { id }, include: scheduledRouteInclude })
    res.json(route)
  })
)
