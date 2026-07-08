import { initialScheduledRoutes } from "@/lib/mock-data/scheduled-routes"
import { expandRecurrence } from "@/lib/scheduled-route-utils"
import type { RouteException, RouteInstance, ScheduledRoute } from "@/types/scheduled-route"

// In-memory store standing in for a backend — same shape/pattern as clientService.ts,
// so swapping either for real API calls later is a same-signature diff.
let store: ScheduledRoute[] = initialScheduledRoutes.map(clone)

function clone(r: ScheduledRoute): ScheduledRoute {
  return {
    ...r,
    origin: { ...r.origin },
    destination: { ...r.destination },
    cargoDetails: { ...r.cargoDetails, categories: [...r.cargoDetails.categories] },
    recurrence: { ...r.recurrence, daysOfWeek: [...r.recurrence.daysOfWeek] },
    defaultAssignment: { ...r.defaultAssignment },
    rateInfo: { ...r.rateInfo },
    exceptions: r.exceptions.map((e) => ({ ...e })),
  }
}

function settle<T>(value: T, ms = 120): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

export async function getRoutes(): Promise<ScheduledRoute[]> {
  return settle(store.map(clone))
}

export async function getRouteById(id: string): Promise<ScheduledRoute | null> {
  const found = store.find((r) => r.id === id)
  return settle(found ? clone(found) : null)
}

export async function createRoute(
  input: Omit<ScheduledRoute, "id" | "createdAt" | "updatedAt" | "exceptions" | "createdBy"> & { createdBy?: string }
): Promise<ScheduledRoute> {
  const now = new Date().toISOString()
  const route: ScheduledRoute = {
    ...input,
    id: `SR-${Date.now().toString().slice(-6)}`,
    exceptions: [],
    createdAt: now,
    updatedAt: now,
    createdBy: input.createdBy ?? "Dispatch Ops",
  }
  store = [route, ...store]
  return settle(clone(route))
}

export async function updateRoute(id: string, patch: Partial<Omit<ScheduledRoute, "id" | "createdAt">>): Promise<ScheduledRoute> {
  let updated: ScheduledRoute | undefined
  store = store.map((r) => {
    if (r.id !== id) return r
    updated = { ...r, ...patch, updatedAt: new Date().toISOString() }
    return updated
  })
  if (!updated) throw new Error(`Scheduled route ${id} not found`)
  return settle(clone(updated))
}

export async function pauseRoute(id: string): Promise<ScheduledRoute> {
  return updateRoute(id, { status: "paused" })
}

/** Stops future generation by setting the recurrence end date to today, without deleting history. */
export async function endRoute(id: string): Promise<ScheduledRoute> {
  const route = store.find((r) => r.id === id)
  if (!route) throw new Error(`Scheduled route ${id} not found`)
  const today = new Date().toISOString().slice(0, 10)
  return updateRoute(id, { status: "ended", recurrence: { ...route.recurrence, endDate: today } })
}

export async function deleteRoute(id: string): Promise<void> {
  store = store.filter((r) => r.id !== id)
  await settle(undefined)
}

export async function addException(routeId: string, exception: Omit<RouteException, "id">): Promise<ScheduledRoute> {
  const route = store.find((r) => r.id === routeId)
  if (!route) throw new Error(`Scheduled route ${routeId} not found`)
  const withId: RouteException = { ...exception, id: `RX-${Date.now().toString().slice(-6)}` }
  const exceptions = [...route.exceptions.filter((e) => e.date !== exception.date), withId]
  return updateRoute(routeId, { exceptions })
}

export async function removeException(routeId: string, exceptionId: string): Promise<ScheduledRoute> {
  const route = store.find((r) => r.id === routeId)
  if (!route) throw new Error(`Scheduled route ${routeId} not found`)
  return updateRoute(routeId, { exceptions: route.exceptions.filter((e) => e.id !== exceptionId) })
}

/**
 * Expands one route's recurrence into dated instances. Thin async wrapper around the
 * pure `expandRecurrence` engine (kept in lib/scheduled-route-utils.ts so it's testable
 * without touching the store or awaiting anything).
 */
export async function generateInstances(routeId: string, fromDate: string, toDate: string): Promise<RouteInstance[]> {
  const route = store.find((r) => r.id === routeId)
  if (!route) return settle([])
  return settle(expandRecurrence(route, fromDate, toDate))
}

/** Rolling generation across every active route — the "keep N days ahead populated" job. */
export async function generateInstancesForAllActiveRoutes(fromDate: string): Promise<Map<string, RouteInstance[]>> {
  const result = new Map<string, RouteInstance[]>()
  for (const route of store) {
    if (route.status !== "active") continue
    const toDate = new Date(new Date(fromDate).getTime() + route.generationHorizonDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    result.set(route.id, expandRecurrence(route, fromDate, toDate))
  }
  return settle(result)
}
