import { apiGet, apiPost, apiPut } from "@/services/apiClient"
import type { ExceptionSeverity, ExceptionType, TripException } from "@/types/trip-tracking"

interface ApiTripException {
  id: string
  type: ExceptionType
  severity: ExceptionSeverity
  description: string
  suggestion: string | null
  raisedMin: number
  status: "open" | "resolved"
  resolvedMin: number | null
  trip: {
    id: string
    vehicle: { regNo: string }
    driver: { name: string }
    sourceRequest: { clientName: string } | null
    sourceRouteInstance: { scheduledRoute: { client: { companyName: string } } } | null
  }
}

interface ListResponse {
  items: ApiTripException[]
}

function mapDbExceptionToException(e: ApiTripException): TripException {
  const client = e.trip.sourceRequest?.clientName ?? e.trip.sourceRouteInstance?.scheduledRoute.client.companyName ?? ""

  return {
    id: e.id,
    tripId: e.trip.id,
    client,
    vehicle: e.trip.vehicle.regNo,
    driver: e.trip.driver.name,
    type: e.type,
    sev: e.severity,
    description: e.description,
    suggestion: e.suggestion ?? "",
    raisedMin: e.raisedMin,
    status: e.status,
    resolvedMin: e.resolvedMin ?? undefined,
  }
}

export async function getTripExceptions(): Promise<TripException[]> {
  const res = await apiGet<ListResponse>("/api/trip-exceptions")
  return res.items.map(mapDbExceptionToException)
}

export async function createTripException(tripId: string, type: ExceptionType, severity: ExceptionSeverity, description: string): Promise<TripException> {
  const created = await apiPost<ApiTripException>("/api/trip-exceptions", { tripId, type, severity, description })
  return mapDbExceptionToException(created)
}

export async function resolveTripException(id: string): Promise<TripException> {
  const updated = await apiPut<ApiTripException>(`/api/trip-exceptions/${id}`, { status: "resolved" })
  return mapDbExceptionToException(updated)
}
