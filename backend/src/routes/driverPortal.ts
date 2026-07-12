import { Router } from "express"
import type { Driver, Prisma } from "@prisma/client"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"
import { BadRequestError, NotFoundError } from "../middleware/errorHandler.js"
import { validateBody } from "../middleware/validate.js"
import { applyMilestoneUpdate, MILESTONE_ORDER } from "../lib/tripMilestone.js"
import { DOCUMENT_EXPIRY_WARNING_DAYS, daysLabel, daysUntil, expiryState } from "../lib/expiry.js"
import { tripInclude } from "./trips.js"
import {
  deliveryProofSchema,
  issueReportSchema,
  updateAvailabilitySchema,
  updateMyDriverProfileSchema,
  uploadDocumentSchema,
  type DeliveryProofInput,
  type IssueReportInput,
  type UpdateAvailabilityInput,
  type UpdateMyDriverProfileInput,
  type UploadDocumentInput,
} from "../schemas/driverPortal.js"

export const driverPortalRouter = Router()

// Mirrors the same duty-hour literals used by the dispatcher notification feed
// (routes/notifications.ts) — no backend OrganizationSettings route exists yet for these.
const MAX_DUTY_HOURS_PER_DAY = 10
const MAX_DUTY_HOURS_PER_WEEK = 60

const driverInclude = {
  vehicles: { select: { regNo: true } },
  leave: true,
  user: { select: { email: true, avatarUrl: true } },
} satisfies Prisma.DriverInclude

function driverId(req: { user?: { driverId: string | null } }): string {
  return req.user!.driverId!
}

driverPortalRouter.get(
  "/profile",
  asyncHandler(async (req, res) => {
    const driver = await prisma.driver.findUnique({ where: { id: driverId(req) }, include: driverInclude })
    if (!driver) throw new NotFoundError("Driver", driverId(req))
    res.json(driver)
  })
)

driverPortalRouter.patch(
  "/profile",
  validateBody(updateMyDriverProfileSchema),
  asyncHandler(async (req, res) => {
    const patch = req.body as UpdateMyDriverProfileInput
    const updated = await prisma.driver.update({ where: { id: driverId(req) }, data: patch, include: driverInclude })
    res.json(updated)
  })
)

driverPortalRouter.patch(
  "/availability",
  validateBody(updateAvailabilitySchema),
  asyncHandler(async (req, res) => {
    const { status } = req.body as UpdateAvailabilityInput
    const updated = await prisma.driver.update({ where: { id: driverId(req) }, data: { status }, include: driverInclude })
    res.json(updated)
  })
)

driverPortalRouter.get(
  "/trips",
  asyncHandler(async (req, res) => {
    const trips = await prisma.trip.findMany({ where: { driverId: driverId(req) }, include: tripInclude, orderBy: { plannedEta: "asc" } })
    res.json({ items: trips })
  })
)

driverPortalRouter.get(
  "/trips/:id",
  asyncHandler(async (req, res) => {
    const trip = await prisma.trip.findFirst({ where: { id: req.params.id, driverId: driverId(req) }, include: tripInclude })
    if (!trip) throw new NotFoundError("Trip", req.params.id)
    res.json(trip)
  })
)

driverPortalRouter.put(
  "/trips/:id/milestone",
  asyncHandler(async (req, res) => {
    const trip = await prisma.trip.findFirst({ where: { id: req.params.id, driverId: driverId(req) } })
    if (!trip) throw new NotFoundError("Trip", req.params.id)
    if (trip.milestone === "delivered") throw new BadRequestError("This trip has already been delivered")
    if (trip.milestone === "drop") throw new BadRequestError("Submit proof of delivery to mark this trip delivered")

    const idx = MILESTONE_ORDER.indexOf(trip.milestone)
    await applyMilestoneUpdate(trip.id, MILESTONE_ORDER[idx + 1])
    const full = await prisma.trip.findUniqueOrThrow({ where: { id: trip.id }, include: tripInclude })
    res.json(full)
  })
)

driverPortalRouter.post(
  "/trips/:id/delivery-proof",
  validateBody(deliveryProofSchema),
  asyncHandler(async (req, res) => {
    const { recipientName, notes, photoUrl } = req.body as DeliveryProofInput
    const trip = await prisma.trip.findFirst({ where: { id: req.params.id, driverId: driverId(req) } })
    if (!trip) throw new NotFoundError("Trip", req.params.id)
    if (trip.milestone === "delivered") throw new BadRequestError("This trip has already been delivered")

    const result = await prisma.$transaction(async (tx) => {
      const proof = await tx.deliveryProof.create({
        data: { tripId: trip.id, recipientName, notes: notes ?? null, photoUrl: photoUrl ?? null },
      })
      const updatedTrip = await tx.trip.update({
        where: { id: trip.id },
        data: { milestone: "delivered", lastUpdateMin: 0 },
        include: tripInclude,
      })
      return { proof, trip: updatedTrip }
    })
    res.status(201).json(result)
  })
)

driverPortalRouter.post(
  "/trips/:id/issues",
  validateBody(issueReportSchema),
  asyncHandler(async (req, res) => {
    const { type, description, photoUrl } = req.body as IssueReportInput
    const trip = await prisma.trip.findFirst({ where: { id: req.params.id, driverId: driverId(req) } })
    if (!trip) throw new NotFoundError("Trip", req.params.id)

    const report = await prisma.tripIssueReport.create({
      data: { tripId: trip.id, driverId: driverId(req), type, description, photoUrl: photoUrl ?? null },
    })
    res.status(201).json(report)
  })
)

driverPortalRouter.get(
  "/documents",
  asyncHandler(async (req, res) => {
    const id = driverId(req)
    const [driver, docs] = await Promise.all([
      prisma.driver.findUniqueOrThrow({ where: { id } }),
      prisma.driverDocument.findMany({ where: { driverId: id }, orderBy: { uploadedAt: "desc" } }),
    ])

    const items = docs.map((d) => ({ ...d, state: expiryState(daysUntil(d.expiryDate)) }))
    const hasLicenseDoc = docs.some((d) => d.name === "Driving license")
    if (!hasLicenseDoc && driver.licenseExpiry) {
      items.unshift({
        id: "license",
        driverId: id,
        name: "Driving license",
        expiryDate: driver.licenseExpiry,
        fileUrl: null,
        uploadedAt: driver.updatedAt,
        state: expiryState(daysUntil(driver.licenseExpiry)),
      })
    }
    res.json({ items })
  })
)

driverPortalRouter.post(
  "/documents",
  validateBody(uploadDocumentSchema),
  asyncHandler(async (req, res) => {
    const id = driverId(req)
    const { name, expiryDate, fileUrl } = req.body as UploadDocumentInput

    // expiryDate is optional — a driver re-uploading just a photo (no new expiry) shouldn't
    // wipe out a previously-recorded expiry, so only touch it when the field was actually sent.
    // For a first-ever "Driving license" upload specifically, fall back to the driver's
    // existing licenseExpiry rather than null — otherwise this new real row would immediately
    // shadow the synthesized entry the GET handler builds from that same field (see below).
    const existing = await prisma.driverDocument.findFirst({ where: { driverId: id, name } })
    let initialExpiry = expiryDate ?? null
    if (!existing && expiryDate === undefined && name === "Driving license") {
      const driver = await prisma.driver.findUnique({ where: { id }, select: { licenseExpiry: true } })
      initialExpiry = driver?.licenseExpiry ?? null
    }
    const doc = existing
      ? await prisma.driverDocument.update({
          where: { id: existing.id },
          data: { expiryDate: expiryDate !== undefined ? expiryDate : undefined, fileUrl: fileUrl ?? null, uploadedAt: new Date() },
        })
      : await prisma.driverDocument.create({ data: { driverId: id, name, expiryDate: initialExpiry, fileUrl: fileUrl ?? null } })

    if (name === "Driving license" && expiryDate !== undefined) {
      await prisma.driver.update({ where: { id }, data: { licenseExpiry: expiryDate } })
    }

    res.status(existing ? 200 : 201).json({ ...doc, state: expiryState(daysUntil(doc.expiryDate)) })
  })
)

/** No cron exists for these — self-healing on read instead, same approach the org-wide
 * dispatcher notification feed already uses (see routes/notifications.ts). Dedupes by title
 * within a 24h window rather than adding a dedicated tracking column. */
async function ensureSyntheticNotifications(driver: Driver, organizationId: string) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000)

  const licenseDays = daysUntil(driver.licenseExpiry)
  if (licenseDays !== null && licenseDays < DOCUMENT_EXPIRY_WARNING_DAYS) {
    const title = "License expiring soon"
    const recent = await prisma.driverNotification.findFirst({ where: { driverId: driver.id, title, createdAt: { gte: since } } })
    if (!recent) {
      await prisma.driverNotification.create({
        data: {
          driverId: driver.id,
          organizationId,
          kind: "alert",
          title,
          body: `Your driving license ${daysLabel(licenseDays)}. Please upload a renewal.`,
        },
      })
    }
  }

  const ratio = Math.max(driver.dutyToday / MAX_DUTY_HOURS_PER_DAY, driver.dutyWeek / MAX_DUTY_HOURS_PER_WEEK)
  if (ratio >= 0.85) {
    const title = "Rest break reminder"
    const recent = await prisma.driverNotification.findFirst({ where: { driverId: driver.id, title, createdAt: { gte: since } } })
    if (!recent) {
      await prisma.driverNotification.create({
        data: {
          driverId: driver.id,
          organizationId,
          kind: "reminder",
          title,
          body: `You've logged ${driver.dutyToday.toFixed(1)}h today. A rest break is due soon.`,
        },
      })
    }
  }
}

driverPortalRouter.get(
  "/notifications",
  asyncHandler(async (req, res) => {
    const id = driverId(req)
    const driver = await prisma.driver.findUniqueOrThrow({ where: { id } })
    await ensureSyntheticNotifications(driver, req.user!.organizationId)

    const items = await prisma.driverNotification.findMany({ where: { driverId: id }, orderBy: { createdAt: "desc" } })
    res.json({ items })
  })
)

driverPortalRouter.patch(
  "/notifications/:id/read",
  asyncHandler(async (req, res) => {
    const existing = await prisma.driverNotification.findFirst({ where: { id: req.params.id, driverId: driverId(req) } })
    if (!existing) throw new NotFoundError("Notification", req.params.id)
    const updated = await prisma.driverNotification.update({ where: { id: existing.id }, data: { unread: false } })
    res.json(updated)
  })
)

driverPortalRouter.post(
  "/notifications/read-all",
  asyncHandler(async (req, res) => {
    await prisma.driverNotification.updateMany({ where: { driverId: driverId(req), unread: true }, data: { unread: false } })
    res.json({ message: "ok" })
  })
)
