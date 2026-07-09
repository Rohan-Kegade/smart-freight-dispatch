import { apiDelete, apiGet, apiPost, apiPut, getOrganizationId, getUserId, toDateInputValue } from "@/services/apiClient"
import type {
  CargoDetails,
  DayOfWeek,
  DefaultAssignment,
  ExceptionType,
  RateInfo,
  Recurrence,
  RecurrencePattern,
  RouteException,
  RouteInstance,
  ScheduledRoute,
  ScheduledRouteStatus,
} from "@/types/scheduled-route"
import type { CargoCategory } from "@/types/request"
import { expandRecurrence } from "@/lib/scheduled-route-utils"

type ApiRecurrencePattern = "daily" | "weekly" | "customDays"
type ApiExceptionType = "skip" | "substituteVehicle" | "substituteDriver" | "reschedule"
type ApiCargoCategory = "Perishable" | "Fragile" | "Hazmat" | "Liquid" | "ODC" | "StandardDry"

interface ApiRouteException {
  id: string
  date: string
  type: ApiExceptionType
  substituteVehicleId: string | null
  substituteDriverId: string | null
  newDepartureTime: string | null
  reason: string | null
}

interface ApiScheduledRoute {
  id: string
  routeName: string
  clientId: string
  status: ScheduledRouteStatus
  originAddress: string
  originLat: number
  originLng: number
  destAddress: string
  destLat: number
  destLng: number
  cargoType: string
  cargoCategories: ApiCargoCategory[]
  cargoWeight: number
  cargoWeightUnit: CargoDetails["weightUnit"]
  cargoVolume: number
  cargoVolumeUnit: CargoDetails["volumeUnit"]
  specialHandlingNotes: string | null
  recurrencePattern: ApiRecurrencePattern
  daysOfWeek: DayOfWeek[]
  recurrenceStartDate: string
  recurrenceEndDate: string | null
  departureTime: string
  estimatedDurationMinutes: number
  defaultVehicleId: string | null
  defaultDriverId: string | null
  fallbackVehicleType: DefaultAssignment["fallbackVehicleType"]
  rateBasis: RateInfo["basis"]
  rate: number
  rateIsOverride: boolean
  generationHorizonDays: number
  exceptions: ApiRouteException[]
  createdBy: { id: string; name: string } | null
  createdAt: string
  updatedAt: string
}

interface ListResponse {
  items: ApiScheduledRoute[]
}

function mapPatternToApi(p: RecurrencePattern): ApiRecurrencePattern {
  return p === "custom-days" ? "customDays" : p
}
function mapPatternFromApi(p: ApiRecurrencePattern): RecurrencePattern {
  return p === "customDays" ? "custom-days" : p
}
function mapExceptionTypeToApi(t: ExceptionType): ApiExceptionType {
  if (t === "substitute-vehicle") return "substituteVehicle"
  if (t === "substitute-driver") return "substituteDriver"
  return t
}
function mapExceptionTypeFromApi(t: ApiExceptionType): ExceptionType {
  if (t === "substituteVehicle") return "substitute-vehicle"
  if (t === "substituteDriver") return "substitute-driver"
  return t
}
function mapCategoryToApi(c: CargoCategory): ApiCargoCategory {
  return c === "Standard Dry" ? "StandardDry" : c
}
function mapCategoryFromApi(c: ApiCargoCategory): CargoCategory {
  return c === "StandardDry" ? "Standard Dry" : c
}

function timeOfDay(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false })
}

function mapException(e: ApiRouteException): RouteException {
  return {
    id: e.id,
    date: toDateInputValue(e.date),
    type: mapExceptionTypeFromApi(e.type),
    substituteVehicleId: e.substituteVehicleId ?? undefined,
    substituteDriverId: e.substituteDriverId ?? undefined,
    newDepartureTime: e.newDepartureTime ? timeOfDay(e.newDepartureTime) : undefined,
    reason: e.reason ?? "",
  }
}

function mapDbRouteToRoute(r: ApiScheduledRoute): ScheduledRoute {
  return {
    id: r.id,
    routeName: r.routeName,
    clientId: r.clientId,
    status: r.status,
    origin: { address: r.originAddress, lat: r.originLat, lng: r.originLng },
    destination: { address: r.destAddress, lat: r.destLat, lng: r.destLng },
    cargoDetails: {
      cargoType: r.cargoType,
      categories: r.cargoCategories.map(mapCategoryFromApi),
      weight: r.cargoWeight,
      weightUnit: r.cargoWeightUnit,
      volume: r.cargoVolume,
      volumeUnit: r.cargoVolumeUnit,
      specialHandlingNotes: r.specialHandlingNotes ?? "",
    },
    recurrence: {
      pattern: mapPatternFromApi(r.recurrencePattern),
      daysOfWeek: r.daysOfWeek,
      startDate: toDateInputValue(r.recurrenceStartDate),
      endDate: r.recurrenceEndDate ? toDateInputValue(r.recurrenceEndDate) : null,
      departureTime: r.departureTime,
      estimatedDurationMinutes: r.estimatedDurationMinutes,
    },
    defaultAssignment: {
      defaultVehicleId: r.defaultVehicleId,
      defaultDriverId: r.defaultDriverId,
      fallbackVehicleType: r.fallbackVehicleType,
    },
    rateInfo: { basis: r.rateBasis, rate: r.rate, isOverride: r.rateIsOverride },
    exceptions: r.exceptions.map(mapException),
    generationHorizonDays: r.generationHorizonDays,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    createdBy: r.createdBy?.name ?? "Dispatch Ops",
  }
}

function mapCargoDetails(c: CargoDetails) {
  return {
    cargoType: c.cargoType,
    categories: c.categories.map(mapCategoryToApi),
    weight: c.weight,
    weightUnit: c.weightUnit,
    volume: c.volume,
    volumeUnit: c.volumeUnit,
    specialHandlingNotes: c.specialHandlingNotes || null,
  }
}
function mapRecurrence(r: Recurrence) {
  return {
    pattern: mapPatternToApi(r.pattern),
    daysOfWeek: r.daysOfWeek,
    startDate: r.startDate,
    endDate: r.endDate || null,
    departureTime: r.departureTime,
    estimatedDurationMinutes: r.estimatedDurationMinutes,
  }
}

/** Only includes keys present in `patch`, so a partial patch (e.g. just `status`) stays partial. */
function mapPatch(patch: Partial<Omit<ScheduledRoute, "id" | "createdAt">>): Record<string, unknown> {
  const payload: Record<string, unknown> = {}

  if (patch.routeName !== undefined) payload.routeName = patch.routeName
  if (patch.clientId !== undefined) payload.clientId = patch.clientId
  if (patch.status !== undefined) payload.status = patch.status
  if (patch.origin !== undefined) payload.origin = patch.origin
  if (patch.destination !== undefined) payload.destination = patch.destination
  if (patch.cargoDetails !== undefined) payload.cargoDetails = mapCargoDetails(patch.cargoDetails)
  if (patch.recurrence !== undefined) payload.recurrence = mapRecurrence(patch.recurrence)
  if (patch.defaultAssignment !== undefined) payload.defaultAssignment = patch.defaultAssignment
  if (patch.rateInfo !== undefined) {
    payload.rateInfo = { basis: patch.rateInfo.basis, rate: patch.rateInfo.rate, isOverride: patch.rateInfo.isOverride }
  }
  if (patch.generationHorizonDays !== undefined) payload.generationHorizonDays = patch.generationHorizonDays

  return payload
}

export async function getRoutes(): Promise<ScheduledRoute[]> {
  const res = await apiGet<ListResponse>("/api/scheduled-routes?pageSize=100")
  return res.items.map(mapDbRouteToRoute)
}

export async function getRouteById(id: string): Promise<ScheduledRoute | null> {
  try {
    const route = await apiGet<ApiScheduledRoute>(`/api/scheduled-routes/${id}`)
    return mapDbRouteToRoute(route)
  } catch {
    return null
  }
}

export async function createRoute(
  input: Omit<ScheduledRoute, "id" | "createdAt" | "updatedAt" | "exceptions" | "createdBy"> & { createdBy?: string }
): Promise<ScheduledRoute> {
  const [organizationId, createdByUserId] = await Promise.all([getOrganizationId(), getUserId()])
  const payload = {
    organizationId,
    createdByUserId,
    routeName: input.routeName,
    clientId: input.clientId,
    status: input.status,
    origin: input.origin,
    destination: input.destination,
    cargoDetails: mapCargoDetails(input.cargoDetails),
    recurrence: mapRecurrence(input.recurrence),
    defaultAssignment: input.defaultAssignment,
    rateInfo: { basis: input.rateInfo.basis, rate: input.rateInfo.rate, isOverride: input.rateInfo.isOverride },
    generationHorizonDays: input.generationHorizonDays,
  }
  const created = await apiPost<ApiScheduledRoute>("/api/scheduled-routes", payload)
  return mapDbRouteToRoute(created)
}

export async function updateRoute(id: string, patch: Partial<Omit<ScheduledRoute, "id" | "createdAt">>): Promise<ScheduledRoute> {
  const updated = await apiPut<ApiScheduledRoute>(`/api/scheduled-routes/${id}`, mapPatch(patch))
  return mapDbRouteToRoute(updated)
}

export async function pauseRoute(id: string): Promise<ScheduledRoute> {
  return updateRoute(id, { status: "paused" })
}

/** Stops future generation by setting the recurrence end date to today, without deleting history. */
export async function endRoute(id: string): Promise<ScheduledRoute> {
  const route = await getRouteById(id)
  if (!route) throw new Error(`Scheduled route ${id} not found`)
  const today = new Date().toISOString().slice(0, 10)
  return updateRoute(id, { status: "ended", recurrence: { ...route.recurrence, endDate: today } })
}

export async function deleteRoute(id: string): Promise<void> {
  await apiDelete(`/api/scheduled-routes/${id}`)
}

export async function addException(routeId: string, exception: Omit<RouteException, "id">): Promise<ScheduledRoute> {
  const payload = {
    date: exception.date,
    type: mapExceptionTypeToApi(exception.type),
    substituteVehicleId: exception.substituteVehicleId || null,
    substituteDriverId: exception.substituteDriverId || null,
    newDepartureTime: exception.newDepartureTime || null,
    reason: exception.reason || null,
  }
  const updated = await apiPost<ApiScheduledRoute>(`/api/scheduled-routes/${routeId}/exceptions`, payload)
  return mapDbRouteToRoute(updated)
}

export async function removeException(routeId: string, exceptionId: string): Promise<ScheduledRoute> {
  const updated = await apiDelete<ApiScheduledRoute>(`/api/scheduled-routes/${routeId}/exceptions/${exceptionId}`)
  return mapDbRouteToRoute(updated)
}

/**
 * Expands one route's recurrence into dated instances. Thin wrapper around the pure
 * `expandRecurrence` engine (lib/scheduled-route-utils.ts) — unchanged; it just needs
 * real route/exception data now instead of mock data.
 */
export async function generateInstances(routeId: string, fromDate: string, toDate: string): Promise<RouteInstance[]> {
  const route = await getRouteById(routeId)
  if (!route) return []
  return expandRecurrence(route, fromDate, toDate)
}

/** Rolling generation across every active route — the "keep N days ahead populated" job. */
export async function generateInstancesForAllActiveRoutes(fromDate: string): Promise<Map<string, RouteInstance[]>> {
  const routes = await getRoutes()
  const result = new Map<string, RouteInstance[]>()
  for (const route of routes) {
    if (route.status !== "active") continue
    const toDate = new Date(new Date(fromDate).getTime() + route.generationHorizonDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    result.set(route.id, expandRecurrence(route, fromDate, toDate))
  }
  return result
}
