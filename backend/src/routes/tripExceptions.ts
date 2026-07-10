import { Router } from "express"
import type { Prisma } from "@prisma/client"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"
import { NotFoundError } from "../middleware/errorHandler.js"
import { validateBody } from "../middleware/validate.js"
import { requirePermission } from "../middleware/auth.js"
import { createTripExceptionSchema, resolveTripExceptionSchema, type CreateTripExceptionInput } from "../schemas/tripException.js"

export const tripExceptionsRouter = Router()

// Same canned copy the old mock's createException() used — there's no real AI behind
// "suggestion" yet, just a placeholder string until that becomes an actual feature.
const SUGGESTION_PLACEHOLDER = "Review the flagged issue and choose whether to notify the client or reassign a vehicle."

const tripExceptionInclude = {
  trip: {
    select: {
      id: true,
      vehicle: { select: { regNo: true } },
      driver: { select: { name: true } },
      sourceRequest: { select: { clientName: true } },
      sourceRouteInstance: { select: { scheduledRoute: { select: { client: { select: { companyName: true } } } } } },
    },
  },
} satisfies Prisma.TripExceptionInclude

tripExceptionsRouter.get(
  "/",
  requirePermission("tripTracking", "view"),
  asyncHandler(async (req, res) => {
    const items = await prisma.tripException.findMany({
      where: { trip: { organizationId: req.user!.organizationId } },
      include: tripExceptionInclude,
      orderBy: { createdAt: "desc" },
    })
    res.json({ items })
  })
)

tripExceptionsRouter.post(
  "/",
  requirePermission("tripTracking", "edit"),
  validateBody(createTripExceptionSchema),
  asyncHandler(async (req, res) => {
    const body: CreateTripExceptionInput = req.body
    const trip = await prisma.trip.findFirst({ where: { id: body.tripId, organizationId: req.user!.organizationId }, select: { id: true } })
    if (!trip) throw new NotFoundError("Trip", body.tripId)

    const created = await prisma.tripException.create({
      data: {
        tripId: body.tripId,
        type: body.type,
        severity: body.severity,
        description: body.description,
        suggestion: SUGGESTION_PLACEHOLDER,
        raisedMin: 0,
      },
      include: tripExceptionInclude,
    })
    res.status(201).json(created)
  })
)

tripExceptionsRouter.put(
  "/:id",
  requirePermission("tripTracking", "edit"),
  validateBody(resolveTripExceptionSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params
    const exists = await prisma.tripException.findFirst({ where: { id, trip: { organizationId: req.user!.organizationId } }, select: { id: true } })
    if (!exists) throw new NotFoundError("TripException", id)

    const updated = await prisma.tripException.update({
      where: { id },
      data: { status: "resolved", resolvedMin: 0 },
      include: tripExceptionInclude,
    })
    res.json(updated)
  })
)
