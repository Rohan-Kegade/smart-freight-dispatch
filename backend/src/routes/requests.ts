import { Router } from "express"
import type { Prisma, VehicleType } from "@prisma/client"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"
import { requirePermission } from "../middleware/auth.js"
import { validateBody } from "../middleware/validate.js"
import { NotFoundError, BadRequestError } from "../middleware/errorHandler.js"
import {
  cargoCategorySchema,
  requestPrioritySchema,
  requestStatusSchema,
  createRequestSchema,
  updateRequestSchema,
  confirmMatchSchema,
} from "../schemas/request.js"
import { computeMatches, recentTripWindowStart, type RateCardLookup } from "../lib/matchScoring.js"
import { getMatchingConfig, getComplianceThresholds } from "../lib/orgSettings.js"

export const requestsRouter = Router()

const requestInclude = {
  client: { select: { id: true, companyName: true } },
  vehicle: { select: { id: true, regNo: true } },
  driver: { select: { id: true, name: true } },
} satisfies Prisma.TransportRequestInclude

requestsRouter.get(
  "/",
  requirePermission("requests", "view"),
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1)
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 20))
    const { search } = req.query
    const status = requestStatusSchema.safeParse(req.query.status)
    const priority = requestPrioritySchema.safeParse(req.query.priority)
    const category = cargoCategorySchema.safeParse(req.query.category)

    const where: Prisma.TransportRequestWhereInput = { organizationId: req.user!.organizationId }
    if (status.success) where.status = status.data
    if (priority.success) where.priority = priority.data
    if (category.success) where.category = category.data
    if (req.query.recurring === "true") where.recurring = true
    if (req.query.recurring === "false") where.recurring = false
    if (req.query.delayed === "true") where.delayed = true
    if (req.query.delayed === "false") where.delayed = false
    if (typeof search === "string" && search.trim()) {
      where.OR = [
        { clientName: { contains: search, mode: "insensitive" } },
        { contactPerson: { contains: search, mode: "insensitive" } },
        { origin: { contains: search, mode: "insensitive" } },
        { dest: { contains: search, mode: "insensitive" } },
      ]
    }

    // statusCounts is a global tally (independent of the current status/search/etc. filters)
    // so the UI can show all-status tab counts alongside a filtered page of results.
    const [items, total, statusGroups] = await Promise.all([
      prisma.transportRequest.findMany({
        where,
        include: requestInclude,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.transportRequest.count({ where }),
      prisma.transportRequest.groupBy({ by: ["status"], where: { organizationId: req.user!.organizationId }, _count: { _all: true } }),
    ])

    const statusCounts = Object.fromEntries(statusGroups.map((g) => [g.status, g._count._all]))

    res.json({ items, page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)), statusCounts })
  })
)

requestsRouter.get(
  "/:id",
  requirePermission("requests", "view"),
  asyncHandler(async (req, res) => {
    const request = await prisma.transportRequest.findFirst({
      where: { id: req.params.id, organizationId: req.user!.organizationId },
      include: requestInclude,
    })
    if (!request) throw new NotFoundError("TransportRequest", req.params.id)
    res.json(request)
  })
)

requestsRouter.post(
  "/",
  requirePermission("requests", "create"),
  validateBody(createRequestSchema),
  asyncHandler(async (req, res) => {
    const client = await prisma.client.findFirst({ where: { id: req.body.clientId, organizationId: req.user!.organizationId }, select: { id: true } })
    if (!client) throw new NotFoundError("Client", req.body.clientId)

    const request = await prisma.transportRequest.create({
      data: { ...req.body, organizationId: req.user!.organizationId },
      include: requestInclude,
    })
    res.status(201).json(request)
  })
)

requestsRouter.put(
  "/:id",
  requirePermission("requests", "edit"),
  validateBody(updateRequestSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params
    const exists = await prisma.transportRequest.findFirst({ where: { id, organizationId: req.user!.organizationId }, select: { id: true } })
    if (!exists) throw new NotFoundError("TransportRequest", id)

    const request = await prisma.transportRequest.update({
      where: { id },
      data: req.body,
      include: requestInclude,
    })
    res.json(request)
  })
)

requestsRouter.delete(
  "/:id",
  requirePermission("requests", "delete"),
  asyncHandler(async (req, res) => {
    const { id } = req.params
    const existing = await prisma.transportRequest.findFirst({
      where: { id, organizationId: req.user!.organizationId },
      select: { id: true, status: true },
    })
    if (!existing) throw new NotFoundError("TransportRequest", id)
    if (existing.status !== "draft" && existing.status !== "pending") {
      throw new BadRequestError("Only draft or pending requests can be deleted")
    }

    await prisma.transportRequest.delete({ where: { id } })
    res.status(204).send()
  })
)

requestsRouter.get(
  "/:id/candidates",
  requirePermission("matching", "view"),
  asyncHandler(async (req, res) => {
    const organizationId = req.user!.organizationId
    const request = await prisma.transportRequest.findFirst({ where: { id: req.params.id, organizationId } })
    if (!request) throw new NotFoundError("TransportRequest", req.params.id)

    const [vehicles, drivers, config, thresholds, tripGroups, client] = await Promise.all([
      prisma.vehicle.findMany({ where: { organizationId, status: "idle" } }),
      prisma.driver.findMany({ where: { organizationId, status: "idle" } }),
      getMatchingConfig(organizationId),
      getComplianceThresholds(organizationId),
      prisma.trip.groupBy({
        by: ["vehicleId"],
        where: { organizationId, createdAt: { gte: recentTripWindowStart() } },
        _count: { _all: true },
      }),
      prisma.client.findUnique({ where: { id: request.clientId }, include: { contract: { include: { rateCard: true } } } }),
    ])

    const tripCountByVehicle = new Map(tripGroups.map((g) => [g.vehicleId, g._count._all]))

    const rateCardByVehicleType = new Map<VehicleType, RateCardLookup>()
    if (client?.contract) {
      const sorted = [...client.contract.rateCard].sort((a, b) => b.effectiveFrom.getTime() - a.effectiveFrom.getTime())
      for (const entry of sorted) {
        if (!rateCardByVehicleType.has(entry.vehicleType)) {
          rateCardByVehicleType.set(entry.vehicleType, { ratePerKm: entry.ratePerKm, flatRate: entry.flatRate })
        }
      }
    }

    const result = computeMatches(request, vehicles, drivers, tripCountByVehicle, config, thresholds, rateCardByVehicleType)
    res.json(result)
  })
)

requestsRouter.post(
  "/:id/match",
  requirePermission("matching", "edit"),
  validateBody(confirmMatchSchema),
  asyncHandler(async (req, res) => {
    const organizationId = req.user!.organizationId
    const { id } = req.params
    const { vehicleId, driverId, scoreSnapshot, cost, isOverride, overrideReason } = req.body

    const request = await prisma.transportRequest.findFirst({ where: { id, organizationId } })
    if (!request) throw new NotFoundError("TransportRequest", id)
    if (request.status !== "pending" && request.status !== "draft") {
      throw new BadRequestError("This request has already been matched")
    }

    const vehicle = await prisma.vehicle.findFirst({ where: { id: vehicleId, organizationId } })
    if (!vehicle) throw new NotFoundError("Vehicle", vehicleId)
    const driver = await prisma.driver.findFirst({ where: { id: driverId, organizationId } })
    if (!driver) throw new NotFoundError("Driver", driverId)
    if (!isOverride && (vehicle.status !== "idle" || driver.status !== "idle")) {
      throw new BadRequestError("This vehicle or driver is no longer available")
    }

    const trip = await prisma.$transaction(async (tx) => {
      await tx.matchDecision.create({
        data: {
          organizationId,
          transportRequestId: id,
          chosenVehicleId: vehicleId,
          chosenDriverId: driverId,
          scoreSnapshot,
          isOverride,
          overrideReason: overrideReason ?? undefined,
          decidedByUserId: req.user!.id,
        },
      })

      await tx.transportRequest.update({
        where: { id },
        data: { status: "scheduled", vehicleId, driverId, rate: cost },
      })

      await tx.vehicle.update({ where: { id: vehicleId }, data: { status: "ontrip" } })
      await tx.driver.update({ where: { id: driverId }, data: { status: "onduty" } })

      const created = await tx.trip.create({
        data: {
          organizationId,
          sourceType: "request",
          sourceRequestId: id,
          vehicleId,
          driverId,
          milestone: "pickup",
          plannedEta: request.pickup,
          currentEta: request.pickup,
        },
        include: {
          vehicle: { select: { id: true, regNo: true } },
          driver: { select: { id: true, name: true } },
        },
      })

      await tx.driverNotification.create({
        data: {
          driverId,
          organizationId,
          kind: "trip",
          title: "New trip assigned",
          body: `${request.origin} → ${request.dest} · pickup ${request.pickup.toLocaleString()}`,
          relatedTripId: created.id,
        },
      })

      return created
    })

    res.status(201).json(trip)
  })
)
