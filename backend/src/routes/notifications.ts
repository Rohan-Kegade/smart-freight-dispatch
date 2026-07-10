import { Router } from "express"
import type { Prisma } from "@prisma/client"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"

export const notificationsRouter = Router()

// Mirrors the frontend's Settings → Compliance & Duty mock defaults (`lib/mock-data/settings.ts`).
// No backend route exists yet for OrganizationSettings, so these are duplicated literals here —
// same acknowledged gap as `vehicle-utils.ts`/`driver-utils.ts` on the frontend.
const DOCUMENT_EXPIRY_WARNING_DAYS = 30
const MAX_DUTY_HOURS_PER_DAY = 10
const MAX_DUTY_HOURS_PER_WEEK = 60

const VEHICLE_TYPE_LABELS: Record<string, string> = {
  mini: "Mini Truck",
  flatbed: "Flatbed",
  reefer: "Refrigerated",
  container: "Container",
  van: "Van",
}

const CARGO_CATEGORY_LABELS: Record<string, string> = {
  StandardDry: "Standard Dry",
}

interface NotificationItem {
  id: string
  severity: "red" | "amber"
  type: "unmatched" | "delay" | "doc" | "clock"
  title: string
  sub: string
  time: string
  action: string
  tripId?: string
  requestId?: string
  vehicleId?: string
  driverId?: string
}

function formatTime(d: Date): string {
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false })
}

function daysUntil(d: Date | null): number | null {
  if (!d) return null
  return Math.round((d.getTime() - Date.now()) / 86400000)
}

function daysLabel(days: number): string {
  return days < 0 ? `expired ${Math.abs(days)}d ago` : `expires in ${days} day${days === 1 ? "" : "s"}`
}

function soonestExpiry(pairs: [string, Date | null][]): { days: number; label: string } | null {
  let best: { days: number; label: string } | null = null
  for (const [label, date] of pairs) {
    const days = daysUntil(date)
    if (days === null) continue
    if (!best || days < best.days) best = { days, label }
  }
  return best
}

const tripInclude = {
  sourceRequest: { select: { origin: true, dest: true } },
  sourceRouteInstance: { select: { scheduledRoute: { select: { originAddress: true, destAddress: true } } } },
} satisfies Prisma.TripInclude

notificationsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const organizationId = req.user!.organizationId
    const [pendingRequests, trips, vehicles, drivers] = await Promise.all([
      prisma.transportRequest.findMany({ where: { status: "pending", organizationId } }),
      prisma.trip.findMany({ where: { milestone: { not: "delivered" }, organizationId }, include: tripInclude }),
      prisma.vehicle.findMany({ where: { organizationId } }),
      prisma.driver.findMany({ where: { organizationId } }),
    ])

    const items: NotificationItem[] = []

    for (const r of pendingRequests) {
      const ageMin = Math.max(0, Math.round((Date.now() - r.createdAt.getTime()) / 60000))
      items.push({
        id: `unmatched-${r.id}`,
        severity: ageMin > 30 ? "red" : "amber",
        type: "unmatched",
        title: `Unmatched request ${r.id}`,
        sub: `${r.origin} → ${r.dest} · ${CARGO_CATEGORY_LABELS[r.category] ?? r.category} · waiting ${ageMin} min`,
        time: formatTime(r.createdAt),
        action: "Assign now",
        requestId: r.id,
      })
    }

    for (const t of trips) {
      if (t.etaDeltaMin <= 10) continue
      const origin = t.sourceRequest?.origin ?? t.sourceRouteInstance?.scheduledRoute.originAddress ?? ""
      const dest = t.sourceRequest?.dest ?? t.sourceRouteInstance?.scheduledRoute.destAddress ?? ""
      items.push({
        id: `delay-${t.id}`,
        severity: t.etaDeltaMin > 45 ? "red" : "amber",
        type: "delay",
        title: `Trip ${t.id} delayed`,
        sub: `${origin} → ${dest} · ${t.etaDeltaMin} min behind schedule`,
        time: formatTime(t.currentEta),
        action: "View",
        tripId: t.id,
      })
    }

    for (const v of vehicles) {
      const found = soonestExpiry([
        ["RC", v.rcExpiry],
        ["Insurance", v.insExpiry],
        ["Fitness cert", v.fitnessExpiry],
        ["Permit", v.permitExpiry],
        ["PUC cert", v.pucExpiry],
      ])
      if (!found || found.days >= DOCUMENT_EXPIRY_WARNING_DAYS) continue
      items.push({
        id: `doc-vehicle-${v.id}`,
        severity: found.days < 0 ? "red" : "amber",
        type: "doc",
        title: `${found.label} expiring — ${v.regNo}`,
        sub: `${VEHICLE_TYPE_LABELS[v.type] ?? v.type} · ${daysLabel(found.days)}`,
        time: "—",
        action: "Renew",
        vehicleId: v.id,
      })
    }

    for (const d of drivers) {
      const found = soonestExpiry([
        ["License", d.licenseExpiry],
        ["Hazmat cert", d.hazmatExpiry],
        ["Refrigerated cert", d.refrigeratedExpiry],
        ["Oversized cert", d.oversizedExpiry],
        ["Defensive cert", d.defensiveExpiry],
      ])
      if (found && found.days < DOCUMENT_EXPIRY_WARNING_DAYS) {
        items.push({
          id: `doc-driver-${d.id}`,
          severity: found.days < 0 ? "red" : "amber",
          type: "doc",
          title: `${found.label} expiring — ${d.name}`,
          sub: daysLabel(found.days),
          time: "—",
          action: "Renew",
          driverId: d.id,
        })
      }

      const ratio = Math.max(d.dutyToday / MAX_DUTY_HOURS_PER_DAY, d.dutyWeek / MAX_DUTY_HOURS_PER_WEEK)
      if (ratio >= 0.85) {
        items.push({
          id: `clock-${d.id}`,
          severity: ratio >= 0.98 ? "red" : "amber",
          type: "clock",
          title: `Duty-hour warning — ${d.name}`,
          sub: `${d.dutyToday.toFixed(1)}h of ${MAX_DUTY_HOURS_PER_DAY}h daily limit reached`,
          time: "now",
          action: "Reassign",
          driverId: d.id,
        })
      }
    }

    items.sort((a, b) => (a.severity === b.severity ? 0 : a.severity === "red" ? -1 : 1))
    res.json({ items })
  })
)
