import { useEffect, useState } from "react"
import { Activity, CheckCircle2, Gauge, List, Truck, Users } from "lucide-react"
import { useTranslation } from "react-i18next"
import { errorMessage } from "@/services/apiClient"
import { getVehicles } from "@/services/vehicleService"
import { getDrivers } from "@/services/driverService"
import { getRequests } from "@/services/requestService"
import { getRoutes } from "@/services/scheduledRouteService"
import { getTrips } from "@/services/tripService"
import { getComplianceThresholdsSync } from "@/services/settingsService"
import { daysUntil as vehicleDaysUntil, vehicleCompliance, typeLabels } from "@/lib/vehicle-utils"
import { dutyDayLimit, dutyWeekLimit } from "@/lib/driver-utils"
import { typeMeta } from "@/lib/schedule-utils"
import { expandRecurrence } from "@/lib/scheduled-route-utils"
import { isDelayed } from "@/lib/trip-tracking-utils"
import type { Vehicle } from "@/types/vehicle"
import type { Driver } from "@/types/driver"
import type { TransportRequest } from "@/types/request"
import type { ScheduledRoute } from "@/types/scheduled-route"
import type { Trip } from "@/types/trip-tracking"
import type { FeedItem, GanttRow, GanttSegmentType, KpiItem, SummaryCardData } from "@/types/dashboard"

// Matches TimelineCard's display window (6:00 → 24:00) and keeps the dashboard's
// "snapshot" compact rather than listing the whole fleet.
const TIMELINE_HOUR_START = 6
const TIMELINE_HOUR_END = 24
const TIMELINE_MAX_ROWS = 10
// Keeps the two side-by-side dashboard cards short enough that the whole page fits one
// screen without scrolling — the true count still shows in the card's badge (see
// feedItemsTotal below), and "View all" links to the uncapped /notifications page.
const NEEDS_ATTENTION_MAX_ROWS = 9

type Translate = (key: string, options?: Record<string, unknown>) => string

function pct(count: number, total: number): number {
  return total > 0 ? Math.round((count / total) * 1000) / 10 : 0
}

function buildVehicleSummary(translate: Translate, vehicles: Vehicle[]): SummaryCardData {
  const idle = vehicles.filter((v) => v.status === "idle").length
  const ontrip = vehicles.filter((v) => v.status === "ontrip").length
  const maintenance = vehicles.filter((v) => v.status === "maintenance").length
  const value = idle + ontrip + maintenance

  const dueForService = vehicles.filter((v) => {
    const d = vehicleDaysUntil(v.nextServiceDate)
    return d !== null && d <= 7
  }).length
  const complianceAlerts = vehicles.filter((v) => vehicleCompliance(v) !== "valid").length

  return {
    title: translate("Vehicles"),
    icon: Truck,
    accent: "blue",
    value,
    valueLabel: translate("total fleet"),
    segments: [
      { pct: pct(idle, value), color: "#16a34a", label: translate("Idle") },
      { pct: pct(ontrip, value), color: "#2563eb", label: translate("On-Trip") },
      { pct: pct(maintenance, value), color: "#d97706", label: translate("Maintenance") },
    ],
    stats: [
      { count: idle, label: translate("Idle"), color: "#16a34a" },
      { count: ontrip, label: translate("On-Trip"), color: "#2563eb" },
      { count: maintenance, label: translate("Maintenance"), color: "#d97706" },
    ],
    highlights: [
      { label: translate("due for service"), value: String(dueForService), tone: dueForService > 0 ? "warning" : "good" },
      { label: translate("compliance alerts"), value: String(complianceAlerts), tone: complianceAlerts > 0 ? "critical" : "good" },
    ],
  }
}

function buildDriverSummary(translate: Translate, drivers: Driver[]): SummaryCardData {
  const idle = drivers.filter((d) => d.status === "idle").length
  const onduty = drivers.filter((d) => d.status === "onduty").length
  const onleave = drivers.filter((d) => d.status === "onleave").length
  const value = idle + onduty + onleave

  const rostered = drivers.filter((d) => d.status !== "inactive")
  const avgDutyToday = rostered.length > 0 ? rostered.reduce((sum, d) => sum + d.dutyToday, 0) / rostered.length : 0
  const dayLimit = dutyDayLimit()
  const weekLimit = dutyWeekLimit()
  const dutyWarnings = drivers.filter((d) => d.dutyToday / dayLimit >= 0.85 || d.dutyWeek / weekLimit >= 0.85).length

  return {
    title: translate("Drivers"),
    icon: Users,
    accent: "violet",
    value,
    valueLabel: translate("on roster"),
    segments: [
      { pct: pct(idle, value), color: "#16a34a", label: translate("Idle") },
      { pct: pct(onduty, value), color: "#2563eb", label: translate("On-Duty") },
      { pct: pct(onleave, value), color: "#94a3b8", label: translate("On-Leave") },
    ],
    stats: [
      { count: idle, label: translate("Idle"), color: "#16a34a" },
      { count: onduty, label: translate("On-Duty"), color: "#2563eb" },
      { count: onleave, label: translate("On-Leave"), color: "#94a3b8" },
    ],
    highlights: [
      { label: translate("avg duty hours today"), value: `${avgDutyToday.toFixed(1)}h`, tone: "good" },
      { label: translate("duty-hour warnings"), value: String(dutyWarnings), tone: dutyWarnings > 0 ? "warning" : "good" },
    ],
  }
}

interface RequestSummaryResult {
  summary: SummaryCardData
  onTimeCount: number
  delayedCount: number
}

function buildRequestSummary(translate: Translate, requests: TransportRequest[]): RequestSummaryResult {
  const pending = requests.filter((r) => r.status === "pending").length
  const inprogress = requests.filter((r) => r.status === "inprogress").length
  const scheduled = requests.filter((r) => r.status === "scheduled").length
  const value = pending + inprogress + scheduled

  const inProgressRequests = requests.filter((r) => r.status === "inprogress")
  const delayedCount = inProgressRequests.filter((r) => r.delayed).length
  const onTimeCount = inProgressRequests.length - delayedCount

  const summary: SummaryCardData = {
    title: translate("Requests"),
    icon: List,
    accent: "amber",
    value,
    valueLabel: translate("active today"),
    segments: [
      { pct: pct(pending, value), color: "#d97706", label: translate("Pending") },
      { pct: pct(inprogress, value), color: "#2563eb", label: translate("In-Progress") },
      { pct: pct(scheduled, value), color: "#7c3aed", label: translate("Scheduled") },
    ],
    stats: [
      { count: pending, label: translate("Pending"), color: "#d97706" },
      { count: inprogress, label: translate("In-Progress"), color: "#2563eb" },
      { count: scheduled, label: translate("Scheduled"), color: "#7c3aed" },
    ],
  }

  return { summary, onTimeCount, delayedCount }
}

/** Today's slice of each active route's recurring blocks, joined onto the real vehicle
 *  roster by id — the same underlying data (real ScheduledRoute + Vehicle records) the
 *  full Vehicle Schedule Gantt uses, just condensed to today's 6am–midnight window. */
function buildTimelineRows(translate: Translate, vehicles: Vehicle[], routes: ScheduledRoute[]): GanttRow[] {
  const todayStr = new Date().toISOString().slice(0, 10)
  const segmentsByVehicleId = new Map<string, { type: GanttSegmentType; start: number; end: number }[]>()

  routes
    .filter((r) => r.status === "active")
    .forEach((route) => {
      expandRecurrence(route, todayStr, todayStr).forEach((instance) => {
        if (instance.status === "cancelled" || !instance.assignedVehicleId || instance.date !== todayStr) return
        const dep = new Date(`${instance.date}T${instance.departureTime}:00`)
        const arr = new Date(instance.estimatedArrival)
        const start = Math.max(TIMELINE_HOUR_START, dep.getHours() + dep.getMinutes() / 60)
        const rawEnd = arr.getHours() + arr.getMinutes() / 60 + (arr.getDate() !== dep.getDate() ? 24 : 0)
        const end = Math.min(TIMELINE_HOUR_END, rawEnd)
        if (end <= start) return

        const type: GanttSegmentType = instance.status === "intransit" ? "transit" : instance.status === "completed" ? "transit" : "assigned"
        const list = segmentsByVehicleId.get(instance.assignedVehicleId) ?? []
        list.push({ type, start, end })
        segmentsByVehicleId.set(instance.assignedVehicleId, list)
      })
    })

  return vehicles
    .filter((v) => v.status !== "inactive")
    .map((v) => {
      const segments = (segmentsByVehicleId.get(v.id) ?? []).sort((a, b) => a.start - b.start)
      if (v.status === "maintenance") segments.push({ type: "maint" as const, start: TIMELINE_HOUR_START, end: TIMELINE_HOUR_END })
      return { plate: v.regNo, vehicleType: translate(typeMeta[v.type]), segments }
    })
    .sort((a, b) => b.segments.length - a.segments.length)
    .slice(0, TIMELINE_MAX_ROWS)
}

function daysLabel(translate: Translate, days: number): string {
  if (days < 0) return translate("expired {{count}}d ago", { count: Math.abs(days) })
  return days === 1
    ? translate("expires in {{count}} day", { count: days })
    : translate("expires in {{count}} days", { count: days })
}

function soonestExpiry(pairs: [string, string][]): { days: number; label: string } | null {
  let best: { days: number; label: string } | null = null
  for (const [label, iso] of pairs) {
    const days = vehicleDaysUntil(iso)
    if (days === null) continue
    if (!best || days < best.days) best = { days, label }
  }
  return best
}

/** Composes the dashboard's "Needs Attention" feed from data every other card already
 *  fetches (vehicles/drivers/requests) plus real Trips — no dedicated backend endpoint,
 *  matching how every other card on this page derives its numbers client-side. Reuses the
 *  same compliance/duty thresholds Vehicle/Driver Master already use (Settings → Compliance). */
function buildNeedsAttentionFeed(translate: Translate, vehicles: Vehicle[], drivers: Driver[], requests: TransportRequest[], trips: Trip[]): FeedItem[] {
  const items: FeedItem[] = []
  const warningDays = getComplianceThresholdsSync().documentExpiryWarningDays
  const dayLimit = dutyDayLimit()
  const weekLimit = dutyWeekLimit()

  requests
    .filter((r) => r.status === "pending")
    .forEach((r) => {
      const time = r.pickup.match(/(\d{2}:\d{2})$/)?.[1] ?? "—"
      items.push({
        severity: r.ageMin > 30 ? "red" : "amber",
        type: "unmatched",
        title: translate("Unmatched request {{id}}", { id: r.id }),
        sub: translate("{{origin}} → {{dest}} · {{category}} · waiting {{ageMin}} min", {
          origin: r.origin,
          dest: r.dest,
          category: translate(r.category),
          ageMin: r.ageMin,
        }),
        time,
        action: translate("Assign now"),
        requestId: r.id,
      })
    })

  trips
    .filter((t) => t.milestone !== "delivered" && isDelayed(t))
    .forEach((t) => {
      items.push({
        severity: t.deltaMin > 45 ? "red" : "amber",
        type: "delay",
        title: translate("Trip {{id}} delayed", { id: t.id }),
        sub: translate("{{origin}} → {{dest}} · {{deltaMin}} min behind schedule", {
          origin: t.origin,
          dest: t.dest,
          deltaMin: t.deltaMin,
        }),
        time: t.curEta,
        action: translate("View"),
        tripId: t.id,
      })
    })

  vehicles.forEach((v) => {
    const found = soonestExpiry([
      ["RC", v.rcExpiry],
      ["Insurance", v.insExpiry],
      ["Fitness cert", v.fitnessExpiry],
      ["Permit", v.permitExpiry],
      ["PUC cert", v.pucExpiry],
    ])
    if (!found || found.days >= warningDays) return
    items.push({
      severity: found.days < 0 ? "red" : "amber",
      type: "doc",
      title: translate("{{label}} expiring — {{regNo}}", { label: translate(found.label), regNo: v.regNo }),
      sub: `${translate(typeLabels[v.type])} · ${daysLabel(translate, found.days)}`,
      time: "—",
      action: translate("Renew"),
      vehicleId: v.id,
    })
  })

  drivers.forEach((d) => {
    const found = soonestExpiry([
      ["License", d.licenseExpiry],
      ["Hazmat cert", d.hazmatExpiry],
      ["Refrigerated cert", d.refrigeratedExpiry],
      ["Oversized cert", d.oversizedExpiry],
      ["Defensive cert", d.defensiveExpiry],
    ])
    if (!found || found.days >= warningDays) return
    items.push({
      severity: found.days < 0 ? "red" : "amber",
      type: "doc",
      title: translate("{{label}} expiring — {{name}}", { label: translate(found.label), name: d.name }),
      sub: daysLabel(translate, found.days),
      time: "—",
      action: translate("Renew"),
      driverId: d.id,
    })
  })

  drivers.forEach((d) => {
    const ratio = Math.max(d.dutyToday / dayLimit, d.dutyWeek / weekLimit)
    if (ratio < 0.85) return
    items.push({
      severity: ratio >= 0.98 ? "red" : "amber",
      type: "clock",
      title: translate("Duty-hour warning — {{name}}", { name: d.name }),
      sub: translate("{{dutyToday}}h of {{dayLimit}}h daily limit reached", { dutyToday: d.dutyToday.toFixed(1), dayLimit }),
      time: translate("now"),
      action: translate("Reassign"),
      driverId: d.id,
    })
  })

  return items.sort((a, b) => (a.severity === b.severity ? 0 : a.severity === "red" ? -1 : 1))
}

/** The KPI strip has no historical time-series backing it (no analytics store exists),
 *  so `trend` is a flat 2-point line at the current value rather than an invented history —
 *  same "don't fabricate data" rule as everywhere else this dashboard was wired to real APIs. */
function buildKpis(translate: Translate, vehicles: Vehicle[], trips: Trip[]): KpiItem[] {
  const deliveredCount = trips.filter((t) => t.milestone === "delivered").length
  const activeCount = trips.length - deliveredCount

  const onTimeCount = trips.filter((t) => !isDelayed(t)).length
  const delayedCount = trips.length - onTimeCount
  const onTimeRate = trips.length > 0 ? Math.round((onTimeCount / trips.length) * 100) : 100

  const fleetInUse = vehicles.filter((v) => v.status !== "inactive")
  const onTripCount = fleetInUse.filter((v) => v.status === "ontrip").length
  const utilization = fleetInUse.length > 0 ? Math.round((onTripCount / fleetInUse.length) * 100) : 0

  return [
    {
      icon: CheckCircle2,
      value: String(deliveredCount),
      delta: translate("{{count}} active", { count: activeCount }),
      deltaTone: "neutral",
      label: translate("Completed trips today"),
      color: "#16a34a",
      bg: "#e7f6ec",
      trend: [deliveredCount, deliveredCount],
      to: "/tracking",
    },
    {
      icon: Gauge,
      value: `${onTimeRate}%`,
      delta: translate("{{count}} delayed", { count: delayedCount }),
      deltaTone: delayedCount > 0 ? "bad" : "neutral",
      label: translate("On-time delivery rate"),
      color: "#2563eb",
      bg: "#e6effd",
      trend: [onTimeRate, onTimeRate],
      to: "/tracking",
    },
    {
      icon: Activity,
      value: `${utilization}%`,
      delta: translate("{{onTripCount}} / {{total}} active", { onTripCount, total: fleetInUse.length }),
      deltaTone: "neutral",
      label: translate("Fleet utilization"),
      color: "#7c3aed",
      bg: "#f0eafc",
      trend: [utilization, utilization],
      to: "/schedule",
    },
  ]
}

export function useDashboardSummary() {
  const { t } = useTranslation("dashboard")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [vehicleSummary, setVehicleSummary] = useState<SummaryCardData | null>(null)
  const [driverSummary, setDriverSummary] = useState<SummaryCardData | null>(null)
  const [requestSummary, setRequestSummary] = useState<SummaryCardData | null>(null)
  const [onTimeCount, setOnTimeCount] = useState(0)
  const [delayedCount, setDelayedCount] = useState(0)
  const [timelineRows, setTimelineRows] = useState<GanttRow[]>([])
  const [feedItems, setFeedItems] = useState<FeedItem[]>([])
  const [feedItemsTotal, setFeedItemsTotal] = useState(0)
  const [kpis, setKpis] = useState<KpiItem[]>([])

  useEffect(() => {
    let alive = true
    Promise.all([getVehicles(), getDrivers(), getRequests(), getRoutes(), getTrips()])
      .then(([vehicles, drivers, requests, routes, trips]) => {
        if (!alive) return
        setVehicleSummary(buildVehicleSummary(t, vehicles))
        setDriverSummary(buildDriverSummary(t, drivers))
        const result = buildRequestSummary(t, requests)
        setRequestSummary(result.summary)
        setOnTimeCount(result.onTimeCount)
        setDelayedCount(result.delayedCount)
        setTimelineRows(buildTimelineRows(t, vehicles, routes))
        const feed = buildNeedsAttentionFeed(t, vehicles, drivers, requests, trips)
        setFeedItems(feed.slice(0, NEEDS_ATTENTION_MAX_ROWS))
        setFeedItemsTotal(feed.length)
        setKpis(buildKpis(t, vehicles, trips))
        setLoading(false)
      })
      .catch((err) => {
        if (!alive) return
        setError(errorMessage(err))
        setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [t])

  return { loading, error, vehicleSummary, driverSummary, requestSummary, onTimeCount, delayedCount, timelineRows, feedItems, feedItemsTotal, kpis }
}
