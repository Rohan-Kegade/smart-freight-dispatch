import { Router } from "express"
import type { Prisma } from "@prisma/client"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"
import { NotFoundError } from "../middleware/errorHandler.js"
import { validateBody } from "../middleware/validate.js"
import { updateTripMilestoneSchema, type UpdateTripMilestoneInput } from "../schemas/trip.js"

export const tripsRouter = Router()

const tripInclude = {
  vehicle: { select: { id: true, regNo: true, type: true } },
  driver: { select: { id: true, name: true, phone: true } },
  sourceRequest: { select: { id: true, clientName: true, origin: true, dest: true, cargoDesc: true } },
  sourceRouteInstance: {
    select: {
      id: true,
      scheduledRoute: { select: { originAddress: true, destAddress: true, cargoType: true, client: { select: { companyName: true } } } },
    },
  },
} satisfies Prisma.TripInclude

tripsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1)
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 20))

    const [items, total] = await Promise.all([
      prisma.trip.findMany({
        include: tripInclude,
        orderBy: { plannedEta: "asc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.trip.count(),
    ])

    res.json({ items, page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) })
  })
)

tripsRouter.put(
  "/:id",
  validateBody(updateTripMilestoneSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params
    const trip = await prisma.trip.findUnique({ where: { id } })
    if (!trip) throw new NotFoundError("Trip", id)

    const { milestone }: UpdateTripMilestoneInput = req.body
    // Mirrors the previous mock-state behavior: advancing a milestone claws back some of the
    // outstanding delay (unless the trip is being closed out as Delivered, where it's left as-is).
    const etaDeltaMin = milestone === "delivered" ? trip.etaDeltaMin : Math.max(0, trip.etaDeltaMin - 10)

    const updated = await prisma.trip.update({
      where: { id },
      data: { milestone, etaDeltaMin, lastUpdateMin: 0 },
      include: tripInclude,
    })
    res.json(updated)
  })
)
