import { apiGet, apiPatch, apiPost, apiPut } from "@/services/apiClient"
import type { DriverStatus, LicenseClass } from "@/types/driver"
import type {
  ActiveTrip,
  DocumentState,
  DriverProfile,
  IssueTypeKey,
  NextTrip,
  PortalDocument,
  PortalNotification,
  ScheduleGroup,
  ScheduleTrip,
  TripDetail,
  TripStage,
} from "@/types/driver-portal"

// ---------- Wire shapes ----------

interface ApiDriverProfile {
  id: string
  name: string
  phone: string
  status: DriverStatus
  emergency: string | null
  licenseNo: string | null
  classes: LicenseClass[]
  hazmatExpiry: string | null
  refrigeratedExpiry: string | null
  oversizedExpiry: string | null
  defensiveExpiry: string | null
  doj: string | null
  user: { email: string; avatarUrl: string | null } | null
}

interface ApiTrip {
  id: string
  milestone: TripStage
  plannedEta: string
  currentEta: string
  etaDeltaMin: number
  vehicle: { id: string; regNo: string; type: string }
  driver: { id: string; name: string; phone: string }
  sourceRequest: { id: string; clientName: string; origin: string; dest: string; cargoDesc: string } | null
  sourceRouteInstance: {
    id: string
    scheduledRoute: { originAddress: string; destAddress: string; cargoType: string; client: { companyName: string } }
  } | null
}

interface ApiDocument {
  id: string
  name: string
  expiryDate: string | null
  fileUrl: string | null
  state: DocumentState
}

interface ApiNotification {
  id: string
  kind: PortalNotification["kind"]
  title: string
  body: string
  createdAt: string
  unread: boolean
}

// ---------- Small display helpers (mirror the codebase's per-service formatting helpers,
// e.g. driverService.ts's initialsFromName / tripService.ts's formatTime) ----------

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase()
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false })
}

function tripOrigin(t: ApiTrip): string {
  return t.sourceRequest?.origin ?? t.sourceRouteInstance?.scheduledRoute.originAddress ?? ""
}
function tripDest(t: ApiTrip): string {
  return t.sourceRequest?.dest ?? t.sourceRouteInstance?.scheduledRoute.destAddress ?? ""
}
function tripClient(t: ApiTrip): string {
  return t.sourceRequest?.clientName ?? t.sourceRouteInstance?.scheduledRoute.client.companyName ?? ""
}
function tripCargo(t: ApiTrip): string {
  return t.sourceRequest?.cargoDesc ?? t.sourceRouteInstance?.scheduledRoute.cargoType ?? ""
}

/** The schema only tracks one ETA per trip (set to the requested pickup time at creation and
 * never moved) plus a running `etaDeltaMin` slippage counter — there's no separate drop-ETA
 * field anywhere in this app (the admin Trip Tracking board has the same single-ETA shape).
 * "Drop" is honestly derived as planned time + current slippage rather than fabricated. */
function tripPickupTime(t: ApiTrip): string {
  return formatTime(t.plannedEta)
}
function tripDropTime(t: ApiTrip): string {
  return formatTime(new Date(new Date(t.currentEta).getTime() + t.etaDeltaMin * 60000).toISOString())
}

function dayLabel(iso: string): string {
  const d = new Date(iso)
  const today = new Date()
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diffDays = Math.round((startOf(d) - startOf(today)) / 86400000)
  if (diffDays === 0) return "Today"
  if (diffDays === 1) return "Tomorrow"
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })
}

export function relativeTime(iso: string): string {
  const min = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (min < 1) return "Just now"
  if (min < 60) return `${min} min ago`
  const hours = Math.floor(min / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return "Yesterday"
  return `${days} days ago`
}

// ---------- Profile ----------

export interface DriverPortalProfile {
  display: DriverProfile
  status: DriverStatus
  phone: string
  emergency: string
  email: string
  avatarUrl: string
}

function mapProfile(d: ApiDriverProfile): DriverPortalProfile {
  const certs: DriverProfile["certs"] = []
  if (d.hazmatExpiry) certs.push({ label: "Hazmat" })
  if (d.refrigeratedExpiry) certs.push({ label: "Cold-chain" })
  if (d.oversizedExpiry) certs.push({ label: "Oversized" })
  if (d.defensiveExpiry) certs.push({ label: "Defensive" })
  if (d.doj) {
    const years = Math.floor((Date.now() - new Date(d.doj).getTime()) / (365.25 * 86400000))
    if (years > 0) certs.push({ label: `${years} yrs exp` })
  }

  return {
    display: {
      name: d.name,
      initials: initialsFromName(d.name),
      phone: d.phone,
      license: d.licenseNo ?? "—",
      licenseClass: d.classes.join(" / ") || "—",
      certs,
    },
    status: d.status,
    phone: d.phone,
    emergency: d.emergency ?? "",
    email: d.user?.email ?? "",
    avatarUrl: d.user?.avatarUrl ?? "",
  }
}

export async function getMyProfile(): Promise<DriverPortalProfile> {
  return mapProfile(await apiGet<ApiDriverProfile>("/api/driver-portal/profile"))
}

export async function updateMyDriverProfile(patch: { phone?: string; emergency?: string }): Promise<DriverPortalProfile> {
  return mapProfile(await apiPatch<ApiDriverProfile>("/api/driver-portal/profile", patch))
}

export async function setAvailability(status: "idle" | "onduty" | "onleave"): Promise<DriverPortalProfile> {
  return mapProfile(await apiPatch<ApiDriverProfile>("/api/driver-portal/availability", { status }))
}

// ---------- Trips ----------

export interface DriverTrip {
  id: string
  milestone: TripStage
  activeTrip: ActiveTrip
  scheduleTrip: ScheduleTrip
  detail: TripDetail
  dayLabel: string
  plannedEtaIso: string
}

function mapTrip(t: ApiTrip): DriverTrip {
  const origin = tripOrigin(t)
  const dest = tripDest(t)
  const client = tripClient(t)
  const cargo = tripCargo(t)
  const vehicle = t.vehicle.regNo
  const pickupTime = tripPickupTime(t)
  const dropTime = tripDropTime(t)
  const label = dayLabel(t.plannedEta)

  return {
    id: t.id,
    milestone: t.milestone,
    plannedEtaIso: t.plannedEta,
    dayLabel: label,
    activeTrip: { id: t.id, client, cargo, vehicle, origin, dest, pickupTime, dropTime },
    scheduleTrip: {
      id: t.id,
      time: pickupTime,
      dur: "",
      origin,
      dest,
      client,
      vehicle,
      recurring: !!t.sourceRouteInstance,
      pickupTime,
      dropTime,
      cargo,
    },
    detail: { when: `${label} · ${pickupTime}`, id: t.id, origin, dest, pickupTime, dropTime, client, cargo, vehicle },
  }
}

export async function getMyTrips(): Promise<DriverTrip[]> {
  const res = await apiGet<{ items: ApiTrip[] }>("/api/driver-portal/trips")
  return res.items.map(mapTrip).sort((a, b) => a.plannedEtaIso.localeCompare(b.plannedEtaIso))
}

export function groupTripsByDay(trips: DriverTrip[]): ScheduleGroup[] {
  const groups: ScheduleGroup[] = []
  for (const trip of trips) {
    let group = groups.find((g) => g.label === trip.dayLabel)
    if (!group) {
      group = { label: trip.dayLabel, trips: [] }
      groups.push(group)
    }
    group.trips.push(trip.scheduleTrip)
  }
  return groups
}

export function nextTripOf(trip: DriverTrip | undefined): NextTrip | null {
  if (!trip) return null
  return {
    id: trip.id,
    when: `${trip.dayLabel} · ${trip.activeTrip.pickupTime}`,
    origin: trip.activeTrip.origin,
    dest: trip.activeTrip.dest,
    client: trip.activeTrip.client,
    vehicle: trip.activeTrip.vehicle,
    pickupTime: trip.activeTrip.pickupTime,
    dropTime: trip.activeTrip.dropTime,
    cargo: trip.activeTrip.cargo,
  }
}

export async function advanceTripMilestone(tripId: string): Promise<DriverTrip> {
  return mapTrip(await apiPut<ApiTrip>(`/api/driver-portal/trips/${tripId}/milestone`, {}))
}

export interface DeliveryProofInput {
  recipientName: string
  notes?: string
  photoUrl?: string
}

export async function submitDeliveryProof(tripId: string, input: DeliveryProofInput): Promise<DriverTrip> {
  const res = await apiPost<{ trip: ApiTrip }>(`/api/driver-portal/trips/${tripId}/delivery-proof`, input)
  return mapTrip(res.trip)
}

export interface IssueReportInput {
  type: IssueTypeKey
  description: string
  photoUrl?: string
}

export async function submitIssueReport(tripId: string, input: IssueReportInput): Promise<void> {
  await apiPost(`/api/driver-portal/trips/${tripId}/issues`, input)
}

// ---------- Documents ----------

function documentStatusText(expiryDate: string | null, state: DocumentState): string {
  if (!expiryDate) return "No expiry on file"
  const days = Math.round((new Date(expiryDate).getTime() - Date.now()) / 86400000)
  if (state === "red") return `Expired ${Math.abs(days)}d ago`
  if (state === "amber") return `Expires in ${days} day${days === 1 ? "" : "s"} · renew soon`
  return `Valid until ${new Date(expiryDate).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}`
}

function mapDocument(d: ApiDocument): PortalDocument {
  return { name: d.name, state: d.state, status: documentStatusText(d.expiryDate, d.state), canRenew: true }
}

export async function getMyDocuments(): Promise<PortalDocument[]> {
  const res = await apiGet<{ items: ApiDocument[] }>("/api/driver-portal/documents")
  return res.items.map(mapDocument)
}

export async function uploadMyDocument(name: string, fileUrl: string, expiryDate?: string): Promise<PortalDocument> {
  return mapDocument(await apiPost<ApiDocument>("/api/driver-portal/documents", { name, fileUrl, expiryDate }))
}

// ---------- Notifications ----------

function mapNotification(n: ApiNotification): PortalNotification {
  return { id: n.id, kind: n.kind, title: n.title, body: n.body, time: relativeTime(n.createdAt), unread: n.unread }
}

export async function getMyNotifications(): Promise<PortalNotification[]> {
  const res = await apiGet<{ items: ApiNotification[] }>("/api/driver-portal/notifications")
  return res.items.map(mapNotification)
}

export async function markNotificationRead(id: string): Promise<void> {
  await apiPatch(`/api/driver-portal/notifications/${id}/read`, {})
}

export async function markAllNotificationsRead(): Promise<void> {
  await apiPost("/api/driver-portal/notifications/read-all", {})
}
