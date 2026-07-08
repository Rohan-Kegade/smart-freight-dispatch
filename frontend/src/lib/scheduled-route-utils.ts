import { HOUR_MS, REF_START_MS } from "@/lib/schedule-utils"
import { NOW_MS as DRIVER_NOW_MS } from "@/lib/driver-schedule-utils"
import type { ScheduleBlock } from "@/types/schedule"
import type { DriverBlock } from "@/types/driver-schedule"
import type {
  DayOfWeek,
  InstanceStatus,
  RecurrencePattern,
  Recurrence,
  RouteException,
  RouteInstance,
  ScheduledRoute,
  ScheduledRouteForm,
  ScheduledRouteStatus,
} from "@/types/scheduled-route"
import type { CargoCategory } from "@/types/request"
import type { VehicleType } from "@/types/vehicle"

// Reuse the exact "now" the Driver Gantt uses so generated instances line up with its
// now-line and status coloring instead of introducing a third, slightly-different clock.
export const NOW_MS = DRIVER_NOW_MS

const DOW_INDEX: Record<DayOfWeek, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
export const DOW_ORDER: DayOfWeek[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

function pad2(n: number): string {
  return String(n).padStart(2, "0")
}

function isoDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

function addMinutesToTime(date: string, time: string, minutes: number): { date: string; time: string } {
  const [h, m] = time.split(":").map(Number)
  const base = new Date(`${date}T00:00:00`)
  base.setHours(h, m + minutes, 0, 0)
  return { date: isoDate(base), time: `${pad2(base.getHours())}:${pad2(base.getMinutes())}` }
}

function dateTimeMs(date: string, time: string): number {
  return new Date(`${date}T${time}:00`).getTime()
}

function activeDowSet(pattern: RecurrencePattern, daysOfWeek: DayOfWeek[]): Set<number> | null {
  if (pattern === "daily") return null
  return new Set(daysOfWeek.map((d) => DOW_INDEX[d]))
}

function instanceStatusFor(depMs: number, arrMs: number): InstanceStatus {
  if (NOW_MS < depMs) return "scheduled"
  if (NOW_MS < arrMs) return "intransit"
  return "completed"
}

/**
 * Pure recurrence engine: expands a route's recurrence rule into dated instances
 * between fromDate/toDate (inclusive), clipped to the route's own start/end date,
 * with exceptions (skip / substitute / reschedule) applied per-date.
 */
export function expandRecurrence(route: ScheduledRoute, fromDate: string, toDate: string): RouteInstance[] {
  const instances: RouteInstance[] = []

  const rangeStart = new Date(`${fromDate}T00:00:00`)
  const routeStart = new Date(`${route.recurrence.startDate}T00:00:00`)
  const rangeEnd = new Date(`${toDate}T00:00:00`)
  const routeEnd = route.recurrence.endDate ? new Date(`${route.recurrence.endDate}T00:00:00`) : null

  const cursorStart = routeStart > rangeStart ? routeStart : rangeStart
  const cursorEnd = routeEnd && routeEnd < rangeEnd ? routeEnd : rangeEnd
  const dows = activeDowSet(route.recurrence.pattern, route.recurrence.daysOfWeek)

  const d = new Date(cursorStart)
  while (d <= cursorEnd) {
    if (!dows || dows.has(d.getDay())) {
      const dateStr = isoDate(d)
      const exc = route.exceptions.find((e) => e.date === dateStr) ?? null

      const departureTime = exc?.type === "reschedule" && exc.newDepartureTime ? exc.newDepartureTime : route.recurrence.departureTime
      const arrival = addMinutesToTime(dateStr, departureTime, route.recurrence.estimatedDurationMinutes)

      let assignedVehicleId = route.defaultAssignment.defaultVehicleId
      let assignedDriverId = route.defaultAssignment.defaultDriverId
      if (exc?.type === "substitute-vehicle" && exc.substituteVehicleId) assignedVehicleId = exc.substituteVehicleId
      if (exc?.type === "substitute-driver" && exc.substituteDriverId) assignedDriverId = exc.substituteDriverId

      const status: InstanceStatus =
        exc?.type === "skip" ? "cancelled" : instanceStatusFor(dateTimeMs(dateStr, departureTime), dateTimeMs(arrival.date, arrival.time))

      instances.push({
        id: `${route.id}_${dateStr}`,
        scheduledRouteId: route.id,
        date: dateStr,
        departureTime,
        estimatedArrival: `${arrival.date}T${arrival.time}:00`,
        assignedVehicleId,
        assignedDriverId,
        status,
        appliedException: exc,
      })
    }
    d.setDate(d.getDate() + 1)
  }

  return instances
}

export function nextOccurrenceDate(route: ScheduledRoute): string | null {
  if (route.status !== "active") return null
  const from = isoDate(new Date(NOW_MS))
  const to = isoDate(new Date(NOW_MS + route.generationHorizonDays * 24 * 60 * 60 * 1000))
  const next = expandRecurrence(route, from, to).find((i) => i.status !== "cancelled")
  return next ? next.date : null
}

export function formatTimeLabel(time: string): string {
  if (!time) return "—"
  const [h, m] = time.split(":").map(Number)
  const period = h >= 12 ? "PM" : "AM"
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${pad2(m)} ${period}`
}

export function recurrenceSummary(recurrence: Recurrence): string {
  const time = formatTimeLabel(recurrence.departureTime)
  if (recurrence.pattern === "daily") return `Daily, ${time}`
  if (recurrence.daysOfWeek.length === 0) return `Custom, ${time}`
  const ordered = DOW_ORDER.filter((d) => recurrence.daysOfWeek.includes(d))
  return `${ordered.join("/")}, ${time}`
}

export interface RouteStatusMeta {
  label: string
  color: string
  bg: string
  dot: string
}

export const routeStatusMeta: Record<ScheduledRouteStatus, RouteStatusMeta> = {
  active: { label: "Active", color: "var(--status-green-fg)", bg: "var(--status-green-bg)", dot: "var(--status-green-dot)" },
  paused: { label: "Paused", color: "var(--status-amber-fg)", bg: "var(--status-amber-bg)", dot: "var(--status-amber-dot)" },
  ended: { label: "Ended", color: "var(--status-grey-fg)", bg: "var(--status-grey-bg)", dot: "var(--status-grey-dot)" },
}

export interface InstanceStatusMeta {
  label: string
  color: string
  bg: string
  dot: string
}

export const instanceStatusMeta: Record<InstanceStatus, InstanceStatusMeta> = {
  scheduled: { label: "Scheduled", color: "var(--status-blue-fg)", bg: "var(--status-blue-bg)", dot: "var(--status-blue-dot)" },
  intransit: { label: "In-Transit", color: "var(--status-blue-deep-fg)", bg: "var(--status-blue-deep-bg)", dot: "var(--status-blue-deep-dot)" },
  completed: { label: "Completed", color: "var(--status-grey-fg)", bg: "var(--status-grey-bg)", dot: "var(--status-grey-dot)" },
  delayed: { label: "Delayed", color: "var(--status-red-fg)", bg: "var(--status-red-bg)", dot: "var(--status-red-dot)" },
  cancelled: { label: "Cancelled", color: "var(--status-grey-light-fg)", bg: "var(--status-grey-light-bg)", dot: "var(--status-grey-light-dot)" },
}

export const exceptionTypeLabels: Record<RouteException["type"], string> = {
  skip: "Skip occurrence",
  "substitute-vehicle": "Substitute vehicle",
  "substitute-driver": "Substitute driver",
  reschedule: "Reschedule time",
}

// ---- Gantt bridging ----
// Vehicle Gantt, Driver Gantt, Vehicle Master and Driver Master each keep their own
// mock roster with no shared ids. They do consistently reuse the same registration
// plate / driver name strings though, so that's the join key used to merge generated
// route blocks onto the right row (plate for vehicles, name for drivers).

export interface ResolvedInstanceLabels {
  client: string
  origin: string
  dest: string
  cargo: string
  vehiclePlate: string
  driverName: string
}

export function instanceToScheduleBlock(instance: RouteInstance, labels: ResolvedInstanceLabels): ScheduleBlock | null {
  if (instance.status === "cancelled") return null
  const kind = instance.status === "intransit" ? "transit" : instance.status === "completed" ? "completed" : "scheduled"
  const depMs = dateTimeMs(instance.date, instance.departureTime)
  const arrMs = new Date(instance.estimatedArrival).getTime()
  return {
    s: (depMs - REF_START_MS) / HOUR_MS,
    e: (arrMs - REF_START_MS) / HOUR_MS,
    kind,
    client: labels.client,
    origin: labels.origin,
    dest: labels.dest,
    driver: labels.driverName,
    cargo: labels.cargo,
    recurring: true,
    delayed: instance.status === "delayed",
  }
}

export function instanceToDriverBlock(instance: RouteInstance, labels: ResolvedInstanceLabels): DriverBlock | null {
  if (instance.status === "cancelled") return null
  const kind = instance.status === "intransit" ? "onduty" : instance.status === "completed" ? "completed" : "scheduled"
  const depMs = dateTimeMs(instance.date, instance.departureTime)
  const arrMs = new Date(instance.estimatedArrival).getTime()
  return {
    s: (depMs - DRIVER_NOW_MS) / HOUR_MS,
    e: (arrMs - DRIVER_NOW_MS) / HOUR_MS,
    kind,
    reqId: instance.id,
    client: labels.client,
    origin: labels.origin,
    dest: labels.dest,
    vehicle: labels.vehiclePlate,
    cargo: labels.cargo,
    recurring: true,
    delayed: instance.status === "delayed",
  }
}

// ---- form <-> entity ----

export function blankScheduledRouteForm(): ScheduledRouteForm {
  return {
    id: null,
    routeName: "",
    clientId: "",
    status: "active",
    originAddress: "",
    destAddress: "",
    cargoType: "",
    categories: [],
    weight: "",
    weightUnit: "tons",
    volume: "",
    volumeUnit: "cbm",
    specialHandlingNotes: "",
    pattern: "daily",
    daysOfWeek: [],
    startDate: "",
    hasEndDate: false,
    endDate: "",
    departureTime: "08:00",
    estimatedDurationMinutes: "120",
    defaultVehicleId: "",
    defaultDriverId: "",
    fallbackVehicleType: "",
    rateBasis: "perTrip",
    rate: "",
    rateIsOverride: false,
    generationHorizonDays: "30",
  }
}

export function routeToForm(r: ScheduledRoute): ScheduledRouteForm {
  return {
    id: r.id,
    routeName: r.routeName,
    clientId: r.clientId,
    status: r.status,
    originAddress: r.origin.address,
    destAddress: r.destination.address,
    cargoType: r.cargoDetails.cargoType,
    categories: [...r.cargoDetails.categories],
    weight: String(r.cargoDetails.weight),
    weightUnit: r.cargoDetails.weightUnit,
    volume: String(r.cargoDetails.volume),
    volumeUnit: r.cargoDetails.volumeUnit,
    specialHandlingNotes: r.cargoDetails.specialHandlingNotes,
    pattern: r.recurrence.pattern,
    daysOfWeek: [...r.recurrence.daysOfWeek],
    startDate: r.recurrence.startDate,
    hasEndDate: !!r.recurrence.endDate,
    endDate: r.recurrence.endDate ?? "",
    departureTime: r.recurrence.departureTime,
    estimatedDurationMinutes: String(r.recurrence.estimatedDurationMinutes),
    defaultVehicleId: r.defaultAssignment.defaultVehicleId ?? "",
    defaultDriverId: r.defaultAssignment.defaultDriverId ?? "",
    fallbackVehicleType: r.defaultAssignment.fallbackVehicleType ?? "",
    rateBasis: r.rateInfo.basis,
    rate: String(r.rateInfo.rate),
    rateIsOverride: r.rateInfo.isOverride,
    generationHorizonDays: String(r.generationHorizonDays),
  }
}

export function formToRoutePayload(
  f: ScheduledRouteForm
): Omit<ScheduledRoute, "id" | "createdAt" | "updatedAt" | "createdBy" | "exceptions"> {
  return {
    routeName: f.routeName.trim(),
    clientId: f.clientId,
    status: f.status,
    origin: { address: f.originAddress.trim(), lat: 0, lng: 0 },
    destination: { address: f.destAddress.trim(), lat: 0, lng: 0 },
    cargoDetails: {
      cargoType: f.cargoType.trim(),
      categories: f.categories,
      weight: Number(f.weight) || 0,
      weightUnit: f.weightUnit,
      volume: Number(f.volume) || 0,
      volumeUnit: f.volumeUnit,
      specialHandlingNotes: f.specialHandlingNotes,
    },
    recurrence: {
      pattern: f.pattern,
      daysOfWeek: f.pattern === "daily" ? [] : f.daysOfWeek,
      startDate: f.startDate,
      endDate: f.hasEndDate && f.endDate ? f.endDate : null,
      departureTime: f.departureTime,
      estimatedDurationMinutes: Number(f.estimatedDurationMinutes) || 0,
    },
    defaultAssignment: {
      defaultVehicleId: f.defaultVehicleId || null,
      defaultDriverId: f.defaultDriverId || null,
      fallbackVehicleType: (f.fallbackVehicleType as VehicleType) || null,
    },
    rateInfo: { basis: f.rateBasis, rate: Number(f.rate) || 0, isOverride: f.rateIsOverride },
    generationHorizonDays: Number(f.generationHorizonDays) || 30,
  }
}

export interface ScheduledRouteFormErrors {
  routeName?: string
  clientId?: string
  originAddress?: string
  destAddress?: string
  startDate?: string
  endDate?: string
  daysOfWeek?: string
  departureTime?: string
  estimatedDurationMinutes?: string
}

export function validateScheduledRouteForm(f: ScheduledRouteForm): ScheduledRouteFormErrors {
  const e: ScheduledRouteFormErrors = {}
  if (!f.routeName.trim()) e.routeName = "Route name is required"
  if (!f.clientId) e.clientId = "Select a client"
  if (!f.originAddress.trim()) e.originAddress = "Origin is required"
  if (!f.destAddress.trim()) e.destAddress = "Destination is required"
  if (!f.startDate) e.startDate = "Start date is required"
  if (f.hasEndDate && f.endDate && f.startDate && f.endDate < f.startDate) e.endDate = "End date must be after the start date"
  if (f.pattern !== "daily" && f.daysOfWeek.length === 0) e.daysOfWeek = "Select at least one day"
  if (!f.departureTime) e.departureTime = "Departure time is required"
  if (!f.estimatedDurationMinutes || Number(f.estimatedDurationMinutes) <= 0) e.estimatedDurationMinutes = "Enter a duration in minutes"
  return e
}

/** Warns (doesn't block) when the chosen vehicle/driver already has an overlapping active route. */
export function checkAssignmentConflicts(form: ScheduledRouteForm, existingRoutes: ScheduledRoute[], excludeRouteId: string | null): string[] {
  const warnings: string[] = []
  if (!form.defaultVehicleId && !form.defaultDriverId) return warnings
  if (!form.departureTime || !form.estimatedDurationMinutes) return warnings

  const formDows = form.pattern === "daily" ? null : new Set(form.daysOfWeek.map((d) => DOW_INDEX[d]))
  const [fh, fm] = form.departureTime.split(":").map(Number)
  const formStartMin = fh * 60 + fm
  const formEndMin = formStartMin + Number(form.estimatedDurationMinutes)

  for (const r of existingRoutes) {
    if (r.id === excludeRouteId || r.status !== "active") continue

    const rDows = r.recurrence.pattern === "daily" ? null : new Set(r.recurrence.daysOfWeek.map((d) => DOW_INDEX[d]))
    const overlapsDays = !formDows || !rDows ? true : [...formDows].some((d) => rDows.has(d))
    if (!overlapsDays) continue

    const [rh, rm] = r.recurrence.departureTime.split(":").map(Number)
    const rStartMin = rh * 60 + rm
    const rEndMin = rStartMin + r.recurrence.estimatedDurationMinutes
    const overlapsTime = formStartMin < rEndMin && rStartMin < formEndMin
    if (!overlapsTime) continue

    if (form.defaultVehicleId && form.defaultVehicleId === r.defaultAssignment.defaultVehicleId) {
      warnings.push(`Vehicle is already committed to "${r.routeName}" on an overlapping day/time.`)
    }
    if (form.defaultDriverId && form.defaultDriverId === r.defaultAssignment.defaultDriverId) {
      warnings.push(`Driver is already committed to "${r.routeName}" on an overlapping day/time.`)
    }
  }
  return warnings
}

export const cargoCategoryOptions: CargoCategory[] = ["Perishable", "Fragile", "Hazmat", "Liquid", "ODC", "Standard Dry"]

export const dayOfWeekOptions: DayOfWeek[] = DOW_ORDER
