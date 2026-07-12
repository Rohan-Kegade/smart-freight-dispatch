import { Router } from "express"
import type { Prisma } from "@prisma/client"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"
import { NotFoundError } from "../middleware/errorHandler.js"
import { validateBody } from "../middleware/validate.js"
import { requirePermission } from "../middleware/auth.js"
import { applyMilestoneUpdate } from "../lib/tripMilestone.js"
import { updateTripMilestoneSchema, type UpdateTripMilestoneInput } from "../schemas/trip.js"

export const tripsRouter = Router()

export const tripInclude = {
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
  requirePermission("tripTracking", "view"),
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1)
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 20))
    const where: Prisma.TripWhereInput = { organizationId: req.user!.organizationId }

    const [items, total] = await Promise.all([
      prisma.trip.findMany({
        where,
        include: tripInclude,
        orderBy: { plannedEta: "asc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.trip.count({ where }),
    ])

    res.json({ items, page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) })
  })
)

tripsRouter.put(
  "/:id",
  requirePermission("tripTracking", "edit"),
  validateBody(updateTripMilestoneSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params
    const trip = await prisma.trip.findFirst({ where: { id, organizationId: req.user!.organizationId } })
    if (!trip) throw new NotFoundError("Trip", id)

    const { milestone }: UpdateTripMilestoneInput = req.body
    await applyMilestoneUpdate(id, milestone)

    // A dispatcher closing the trip out manually — the driver's own delivery-proof endpoint
    // (routes/driverPortal.ts) sets "delivered" directly and skips this self-notification.
    if (milestone === "delivered" && trip.milestone !== "delivered") {
      await prisma.driverNotification.create({
        data: {
          driverId: trip.driverId,
          organizationId: trip.organizationId,
          kind: "trip",
          title: "Trip completed",
          body: `Trip ${trip.id} was marked delivered.`,
          relatedTripId: trip.id,
        },
      })
    }

    const updated = await prisma.trip.findUniqueOrThrow({ where: { id }, include: tripInclude })
    res.json(updated)
  })
)
