import { apiGet, apiPut } from "@/services/apiClient"
import type { Milestone, Trip } from "@/types/trip-tracking"
import type { VehicleType } from "@/types/vehicle"

interface ApiTrip {
  id: string
  milestone: Milestone
  plannedEta: string
  currentEta: string
  etaDeltaMin: number
  lastUpdateMin: number
  vehicle: { id: string; regNo: string; type: VehicleType }
  driver: { id: string; name: string; phone: string }
  sourceRequest: { id: string; clientName: string; origin: string; dest: string; cargoDesc: string } | null
  sourceRouteInstance: {
    id: string
    scheduledRoute: { originAddress: string; destAddress: string; cargoType: string; client: { companyName: string } }
  } | null
}

interface ListResponse {
  items: ApiTrip[]
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase()
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false })
}

function mapDbTripToTrip(t: ApiTrip): Trip {
  const route = t.sourceRouteInstance?.scheduledRoute

  return {
    id: t.id,
    client: t.sourceRequest?.clientName ?? route?.client.companyName ?? "",
    vehicle: t.vehicle.regNo,
    driver: t.driver.name,
    initials: initialsFromName(t.driver.name),
    phone: t.driver.phone,
    type: t.vehicle.type,
    origin: t.sourceRequest?.origin ?? route?.originAddress ?? "",
    dest: t.sourceRequest?.dest ?? route?.destAddress ?? "",
    milestone: t.milestone,
    plannedEta: formatTime(t.plannedEta),
    curEta: formatTime(t.currentEta),
    deltaMin: t.etaDeltaMin,
    updateMin: t.lastUpdateMin,
    cargo: t.sourceRequest?.cargoDesc ?? route?.cargoType ?? "",
  }
}

export async function getTrips(): Promise<Trip[]> {
  const res = await apiGet<ListResponse>("/api/trips?pageSize=100")
  return res.items.map(mapDbTripToTrip)
}

export async function updateTripMilestone(id: string, milestone: Milestone): Promise<Trip> {
  const updated = await apiPut<ApiTrip>(`/api/trips/${id}`, { milestone })
  return mapDbTripToTrip(updated)
}
