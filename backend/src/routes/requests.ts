import { Router } from "express"
import type { Prisma, VehicleType } from "@prisma/client"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"
import { requirePermission } from "../middleware/auth.js"
import { aiLimiter } from "../middleware/rateLimit.js"
import { validateBody } from "../middleware/validate.js"
import { NotFoundError, BadRequestError } from "../middleware/errorHandler.js"
import {
  cargoCategorySchema,
  requestPrioritySchema,
  requestStatusSchema,
  createRequestSchema,
  updateRequestSchema,
  confirmMatchSchema,
  parseRequestTextSchema,
  transcribeAudioSchema,
} from "../schemas/request.js"
import { computeMatches, recentTripWindowStart, type RateCardLookup } from "../lib/matchScoring.js"
import { getMatchingConfig, getComplianceThresholds } from "../lib/orgSettings.js"
import { parseTransportRequestText, transcribeAudio } from "../lib/aiParse.js"
import { resolvePoint } from "../lib/geocoding.js"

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

    const [originGeo, destGeo] = await Promise.all([
      resolvePoint(req.body.origin, req.body.originLat, req.body.originLng),
      resolvePoint(req.body.dest, req.body.destLat, req.body.destLng),
    ])

    const request = await prisma.transportRequest.create({
      data: {
        ...req.body,
        organizationId: req.user!.organizationId,
        originLat: originGeo.lat,
        originLng: originGeo.lng,
        destLat: destGeo.lat,
        destLng: destGeo.lng,
      },
      include: requestInclude,
    })
    res.status(201).json(request)
  })
)

requestsRouter.post(
  "/parse",
  requirePermission("requests", "create"),
  aiLimiter,
  validateBody(parseRequestTextSchema),
  asyncHandler(async (req, res) => {
    const fields = await parseTransportRequestText(req.body.text)
    res.json({ fields })
  })
)

requestsRouter.post(
  "/transcribe",
  requirePermission("requests", "create"),
  aiLimiter,
  validateBody(transcribeAudioSchema),
  asyncHandler(async (req, res) => {
    const text = await transcribeAudio(req.body.audio, req.body.mimeType)
    res.json({ text })
  })
)

requestsRouter.put(
  "/:id",
  requirePermission("requests", "edit"),
  validateBody(updateRequestSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params
    const exists = await prisma.transportRequest.findFirst({ where: { id, organizationId: req.user!.organizationId }, select: { id: true, status: true } })
    if (!exists) throw new NotFoundError("TransportRequest", id)
    if (exists.status !== "draft" && exists.status !== "pending") {
      throw new BadRequestError("Only draft or pending requests can be edited")
    }

    const data: Prisma.TransportRequestUpdateInput = { ...req.body }
    const [originGeo, destGeo] = await Promise.all([
      typeof req.body.origin === "string" ? resolvePoint(req.body.origin, req.body.originLat, req.body.originLng) : Promise.resolve(undefined),
      typeof req.body.dest === "string" ? resolvePoint(req.body.dest, req.body.destLat, req.body.destLng) : Promise.resolve(undefined),
    ])
    if (originGeo !== undefined) {
      data.originLat = originGeo.lat
      data.originLng = originGeo.lng
    }
    if (destGeo !== undefined) {
      data.destLat = destGeo.lat
      data.destLng = destGeo.lng
    }

    const request = await prisma.transportRequest.update({
      where: { id },
      data,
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

    const trip = await prisma.$transaction(async (tx) => {
      // Claim the request/vehicle/driver via conditional updateMany's — the where clause
      // doubles as the availability check, so it's re-verified atomically inside the same
      // transaction instead of on a stale findFirst read from before it started. This is what
      // stops two concurrent confirms from both succeeding against the same resource, and
      // isOverride never skips it — override only changes what gets *recommended*, not whether
      // the vehicle/driver is actually free right now.
      const requestClaim = await tx.transportRequest.updateMany({
        where: { id, organizationId, status: { in: ["pending", "draft"] } },
        data: { status: "scheduled", vehicleId, driverId, rate: cost },
      })
      if (requestClaim.count === 0) throw new BadRequestError("This request has already been matched")

      const vehicleClaim = await tx.vehicle.updateMany({
        where: { id: vehicleId, organizationId, status: "idle" },
        data: { status: "ontrip", driverId },
      })
      if (vehicleClaim.count === 0) throw new BadRequestError("This vehicle is no longer available")

      const driverClaim = await tx.driver.updateMany({
        where: { id: driverId, organizationId, status: "idle" },
        data: { status: "onduty" },
      })
      if (driverClaim.count === 0) throw new BadRequestError("This driver is no longer available")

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
