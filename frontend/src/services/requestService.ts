import { apiGet } from "@/services/apiClient"
import type { CargoCategory, RequestPriority, RequestStatus, TransportRequest } from "@/types/request"

type ApiCargoCategory = "Perishable" | "Fragile" | "Hazmat" | "Liquid" | "ODC" | "StandardDry"

interface ApiTransportRequest {
  id: string
  status: RequestStatus
  priority: RequestPriority
  clientName: string
  category: ApiCargoCategory
  origin: string
  dest: string
  pickup: string
  rate: number | null
  recurring: boolean
  delayed: boolean
  createdAt: string
  vehicle: { id: string; regNo: string } | null
  driver: { id: string; name: string } | null
}

interface ListResponse {
  items: ApiTransportRequest[]
}

function mapCategory(c: ApiCargoCategory): CargoCategory {
  return c === "StandardDry" ? "Standard Dry" : c
}

/** Mirrors the mock data's "Today HH:MM" / "Tomorrow HH:MM" / "Yesterday HH:MM" convention that
 *  request-utils.ts's fDate filter string-matches against; anything further out falls back to a
 *  plain date, which the filter's "week" case already treats as "not yesterday" (i.e. included). */
function formatPickup(iso: string): string {
  const date = new Date(iso)
  const now = new Date()
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const diffDays = Math.round((startOfDay(date) - startOfDay(now)) / 86400000)
  const hhmm = date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false })

  if (diffDays === 0) return `Today ${hhmm}`
  if (diffDays === 1) return `Tomorrow ${hhmm}`
  if (diffDays === -1) return `Yesterday ${hhmm}`
  return `${date.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}, ${hhmm}`
}

function formatRate(rate: number | null): string {
  return rate != null ? `₹${rate.toLocaleString("en-IN")}` : "—"
}

function mapDbRequestToRequest(r: ApiTransportRequest): TransportRequest {
  return {
    id: r.id,
    client: r.clientName,
    category: mapCategory(r.category),
    origin: r.origin,
    dest: r.dest,
    pickup: formatPickup(r.pickup),
    priority: r.priority,
    status: r.status,
    vehicle: r.vehicle?.regNo ?? "",
    driver: r.driver?.name ?? "",
    rate: formatRate(r.rate),
    // Mirrors the mock data's convention: only "pending" (awaiting a match) accrues a wait time.
    ageMin: r.status === "pending" ? Math.max(0, Math.round((Date.now() - new Date(r.createdAt).getTime()) / 60000)) : 0,
    recurring: r.recurring,
    delayed: r.delayed,
  }
}

export async function getRequests(): Promise<TransportRequest[]> {
  const res = await apiGet<ListResponse>("/api/requests?pageSize=100")
  return res.items.map(mapDbRequestToRequest)
}
