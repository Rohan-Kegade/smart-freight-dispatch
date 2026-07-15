import { apiDelete, apiGet, apiPost, apiPut } from "@/services/apiClient"
import type { CargoCategory, RequestPriority, RequestStatus, TransportRequest } from "@/types/request"
import type { RequestForm } from "@/types/transport-request"

type ApiCargoCategory = "Perishable" | "Fragile" | "Hazmat" | "Liquid" | "ODC" | "StandardDry" | "Livestock"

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
  updatedAt: string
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
export function formatPickup(iso: string): string {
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

export function mapDbRequestToRequest(r: ApiTransportRequest): TransportRequest {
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

export interface ApiRequestDetail extends ApiTransportRequest {
  clientId: string
  contactPerson: string
  phone: string
  categories: string[]
  cargoDesc: string
  specialNotes: string | null
  weight: number
  weightUnit: "kg" | "tons"
  volume: number | null
  volumeUnit: "cbm" | "ft"
  originLat: number | null
  originLng: number | null
  destLat: number | null
  destLng: number | null
  deliveryMode: "fixed" | "flexible"
  deliveryWindow: string | null
  deliveryDT: string | null
  budget: number | null
  prefVehicleType: string | null
  prefDriverName: string | null
  frequency: "daily" | "weekly" | "custom" | null
}

export async function getRequest(id: string): Promise<ApiRequestDetail> {
  return apiGet<ApiRequestDetail>(`/api/requests/${id}`)
}

/** Inverse of `mapFormToRequestPayload`'s ISO-string handling — datetime-local inputs take an
 *  unzoned "YYYY-MM-DDTHH:mm" in the browser's local time, so this must undo `new Date(iso)`
 *  using local getters, not slice off the "Z" (which would silently shift the displayed time). */
function toLocalDatetimeInput(iso: string | null): string {
  if (!iso) return ""
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// Frontend cargo-category tags (shown in the multi-select) don't map 1:1 onto the backend's
// CargoCategory enum — the labels are more descriptive than the enum values they represent.
const categoryTagToEnum: Record<string, ApiCargoCategory> = {
  "Perishable / Refrigerated": "Perishable",
  Fragile: "Fragile",
  Hazmat: "Hazmat",
  Liquid: "Liquid",
  "Oversized / ODC": "ODC",
  "Standard Dry": "StandardDry",
  Livestock: "Livestock",
}

export interface CreateRequestPayload {
  status: "draft" | "pending"
  priority: RequestPriority
  clientId: string
  clientName: string
  contactPerson: string
  phone: string
  category: ApiCargoCategory
  categories: string[]
  cargoDesc: string
  specialNotes: string | null
  weight: number
  weightUnit: "kg" | "tons"
  volume: number | null
  volumeUnit: "cbm" | "ft"
  origin: string
  originLat: number | null
  originLng: number | null
  dest: string
  destLat: number | null
  destLng: number | null
  pickup: string
  deliveryMode: "fixed" | "flexible"
  deliveryWindow: string | null
  deliveryDT: string | null
  prefVehicleType: string | null
  prefDriverName: string | null
  budget: number | null
  recurring: boolean
  frequency: "daily" | "weekly" | "custom" | null
}

/** Maps the New Transport Request form + resolved client into the backend's create-request
 *  payload shape. The primary `category` enum is derived from the first selected tag —
 *  the full raw tag list still goes into `categories` (an untyped string[] column). */
export function mapFormToRequestPayload(form: RequestForm, clientId: string, status: "draft" | "pending"): CreateRequestPayload {
  const primaryTag = form.categories[0]
  return {
    status,
    priority: form.priority,
    clientId,
    clientName: form.clientName,
    contactPerson: form.contactPerson,
    phone: form.phone,
    category: (primaryTag && categoryTagToEnum[primaryTag]) || "StandardDry",
    categories: form.categories,
    cargoDesc: form.cargoDesc,
    specialNotes: form.specialNotes || null,
    weight: Number(form.weight) || 0,
    weightUnit: form.weightUnit,
    volume: form.volume ? Number(form.volume) : null,
    volumeUnit: form.volumeUnit,
    origin: form.pickup,
    originLat: form.pickupLat,
    originLng: form.pickupLng,
    dest: form.drop,
    destLat: form.dropLat,
    destLng: form.dropLng,
    pickup: form.pickupDT ? new Date(form.pickupDT).toISOString() : new Date().toISOString(),
    deliveryMode: form.deliveryMode,
    deliveryWindow: form.deliveryWindow || null,
    deliveryDT: form.deliveryDT ? new Date(form.deliveryDT).toISOString() : null,
    prefVehicleType: form.prefVehicle || null,
    prefDriverName: form.prefDriver || null,
    budget: form.budget ? Number(form.budget) : null,
    recurring: form.recurring,
    frequency: form.recurring ? form.frequency : null,
  }
}

/** Inverse of `categoryTagToEnum` — the primary `category` enum only recovers one tag, so the
 *  full `categories` array (kept verbatim on save) is preferred when present. */
const enumToCategoryTag: Record<ApiCargoCategory, string> = {
  Perishable: "Perishable / Refrigerated",
  Fragile: "Fragile",
  Hazmat: "Hazmat",
  Liquid: "Liquid",
  ODC: "Oversized / ODC",
  StandardDry: "Standard Dry",
  Livestock: "Livestock",
}

/** Maps a saved request back into the New Request form's shape, for the Edit flow. */
export function mapRequestDetailToForm(detail: ApiRequestDetail): RequestForm {
  return {
    clientName: detail.clientName,
    contactPerson: detail.contactPerson,
    phone: detail.phone,
    cargoDesc: detail.cargoDesc,
    categories: detail.categories.length > 0 ? detail.categories : [enumToCategoryTag[detail.category]],
    weight: String(detail.weight),
    weightUnit: detail.weightUnit,
    volume: detail.volume != null ? String(detail.volume) : "",
    volumeUnit: detail.volumeUnit,
    specialNotes: detail.specialNotes ?? "",
    pickup: detail.origin,
    pickupLat: detail.originLat,
    pickupLng: detail.originLng,
    drop: detail.dest,
    dropLat: detail.destLat,
    dropLng: detail.destLng,
    pickupDT: toLocalDatetimeInput(detail.pickup),
    deliveryDT: toLocalDatetimeInput(detail.deliveryDT),
    deliveryMode: detail.deliveryMode,
    deliveryWindow: detail.deliveryWindow ?? "",
    priority: detail.priority,
    prefVehicle: detail.prefVehicleType ?? "",
    prefDriver: detail.prefDriverName ?? "",
    budget: detail.budget != null ? String(detail.budget) : "",
    recurring: detail.recurring,
    frequency: "weekly",
  }
}

export async function createRequest(payload: CreateRequestPayload): Promise<ApiRequestDetail> {
  return apiPost<ApiRequestDetail>("/api/requests", payload)
}

// `CreateRequestPayload.status` is narrowed to "draft" | "pending" for the create/edit form —
// updates also need to express a cancellation, so this widens just the status field to the
// full backend enum rather than loosening the form-facing payload type.
export async function updateRequest(
  id: string,
  payload: Partial<Omit<CreateRequestPayload, "status">> & { status?: RequestStatus }
): Promise<ApiRequestDetail> {
  return apiPut<ApiRequestDetail>(`/api/requests/${id}`, payload)
}

export async function deleteRequest(id: string): Promise<void> {
  await apiDelete(`/api/requests/${id}`)
}

/** Copies an existing request into a new draft — same client/cargo/route/timing, left as a
 *  draft (rather than pending) so the duplicate goes through review/edit before it's eligible
 *  for matching. */
export async function duplicateRequest(id: string): Promise<ApiRequestDetail> {
  const detail = await getRequest(id)
  const payload: CreateRequestPayload = {
    status: "draft",
    priority: detail.priority,
    clientId: detail.clientId,
    clientName: detail.clientName,
    contactPerson: detail.contactPerson,
    phone: detail.phone,
    category: detail.category,
    categories: detail.categories,
    cargoDesc: detail.cargoDesc,
    specialNotes: detail.specialNotes,
    weight: detail.weight,
    weightUnit: detail.weightUnit,
    volume: detail.volume,
    volumeUnit: detail.volumeUnit,
    origin: detail.origin,
    originLat: detail.originLat,
    originLng: detail.originLng,
    dest: detail.dest,
    destLat: detail.destLat,
    destLng: detail.destLng,
    pickup: detail.pickup,
    deliveryMode: detail.deliveryMode,
    deliveryWindow: detail.deliveryWindow,
    deliveryDT: detail.deliveryDT,
    prefVehicleType: detail.prefVehicleType,
    prefDriverName: detail.prefDriverName,
    budget: detail.budget,
    recurring: detail.recurring,
    frequency: detail.frequency,
  }
  return createRequest(payload)
}

export interface ParsedRequestFields {
  clientName?: string
  contactPerson?: string
  phone?: string
  cargoDesc?: string
  categories?: string[]
  weight?: number
  weightUnit?: "kg" | "tons"
  volume?: number
  volumeUnit?: "cbm" | "ft"
  specialNotes?: string
  pickup?: string
  drop?: string
  pickupDT?: string
  deliveryDT?: string
  deliveryMode?: "fixed" | "flexible"
  deliveryWindow?: string
  priority?: RequestPriority
  prefVehicle?: string
  prefDriver?: string
  budget?: number
}

/** AI-parses free text describing a transport request into structured form fields. */
export async function parseRequestText(text: string): Promise<ParsedRequestFields> {
  const res = await apiPost<{ fields: ParsedRequestFields }>("/api/requests/parse", { text })
  return res.fields
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      // reader.result is a "data:<mime>;base64,<data>" URI — only the payload after the comma goes to the API.
      const dataUrl = reader.result as string
      resolve(dataUrl.slice(dataUrl.indexOf(",") + 1))
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

/** Uploads a dictated audio clip for transcription via the backend's Gemini-backed endpoint. */
export async function transcribeAudio(audio: Blob): Promise<string> {
  const base64 = await blobToBase64(audio)
  const res = await apiPost<{ text: string }>("/api/requests/transcribe", { audio: base64, mimeType: audio.type })
  return res.text
}
