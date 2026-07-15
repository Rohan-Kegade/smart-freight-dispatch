import { apiGet, apiPost } from "@/services/apiClient"
import { getRequest, formatPickup } from "@/services/requestService"
import { getRoute } from "@/services/geocodeService"
import { typeLabels } from "@/lib/vehicle-utils"
import i18n from "@/i18n"
import type { ExcludedCandidate, MatchFactorScores, MatchRecommendation, MatchWarning, RequestSummary } from "@/types/match-assign"
import type { VehicleType } from "@/types/vehicle"

// Mirrors backend/src/lib/matchScoring.ts's heuristic distance model — used only when a request's
// origin/dest haven't been geocoded (see lib/geocoding.ts on the backend), so this stays an
// approximate, clearly-labeled fallback rather than the primary source of truth.
const ASSUMED_TRIP_DISTANCE_KM = 150
const AVG_SPEED_KMPH = 32
// Mirrors backend/src/lib/geocoding.ts's ROAD_DISTANCE_FACTOR — same straight-line-to-road
// correction, kept in sync manually since this is a separate deploy target from the backend.
const ROAD_DISTANCE_FACTOR = 1.3
const EARTH_RADIUS_KM = 6371

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const lat1 = (a.lat * Math.PI) / 180
  const lat2 = (b.lat * Math.PI) / 180
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h))
}

interface ApiVehicle {
  id: string
  regNo: string
  type: VehicleType
  maxWeight: number
  maxVolume: number
  tempRange: string | null
  permitType: string
  permitExpiry: string | null
  fitnessExpiry: string | null
  rcExpiry: string | null
  lastOdo: number | null
  gps: boolean
  locationLat: number | null
  locationLng: number | null
}

interface ApiDriver {
  id: string
  name: string
  phone: string
  classes: string[]
  rating: number
  doj: string | null
  hazmatExpiry: string | null
  refrigeratedExpiry: string | null
  oversizedExpiry: string | null
}

interface ApiCandidate {
  vehicle: ApiVehicle
  driver: ApiDriver
  factors: MatchFactorScores
  cost: number
  distanceKm: number
  warnings: MatchWarning[]
}

interface ApiCandidatesResponse {
  recommendations: ApiCandidate[]
  excluded: ExcludedCandidate[]
}

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
}

function certsFor(driver: ApiDriver, now: Date): string[] {
  const tags: string[] = []
  if (driver.refrigeratedExpiry && new Date(driver.refrigeratedExpiry) > now) tags.push("Cold-chain")
  if (driver.hazmatExpiry && new Date(driver.hazmatExpiry) > now) tags.push("Hazmat")
  if (driver.oversizedExpiry && new Date(driver.oversizedExpiry) > now) tags.push("Oversized")
  if (driver.doj) {
    const years = Math.floor((now.getTime() - new Date(driver.doj).getTime()) / (365 * 24 * 60 * 60 * 1000))
    if (years > 0) tags.push(`${years} yrs`)
  }
  return tags
}

function slotFitFor(pickupIso: string, distanceKm: number): [number, number, number, number] {
  const pickup = new Date(pickupIso)
  const dayStart = new Date(pickup.getFullYear(), pickup.getMonth(), pickup.getDate()).getTime()
  const pickupFrac = Math.min(1, Math.max(0, (pickup.getTime() - dayStart) / 86400000))
  const durationFrac = distanceKm / AVG_SPEED_KMPH / 24
  const endFrac = Math.min(1, pickupFrac + durationFrac)
  return [Math.max(0, pickupFrac - 0.05), pickupFrac, endFrac, Math.min(1, endFrac + 0.05)]
}

function slotText(pickupIso: string, distanceKm: number): string {
  const pickup = new Date(pickupIso)
  const eta = new Date(pickup.getTime() + (distanceKm / AVG_SPEED_KMPH) * 3600000)
  const fmt = (d: Date) => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false })
  return `${formatPickup(pickup.toISOString())} → est. ${fmt(eta)}`
}

function explanationFor(vehicle: ApiVehicle, driver: ApiDriver, factors: MatchFactorScores, warnings: MatchWarning[]): string {
  const strengths: string[] = []
  if (factors.proximity >= 80) strengths.push(`is stationed close to the pickup point`)
  if (factors.cargoCompatibility >= 90) strengths.push(`is well suited to this cargo`)
  if (factors.certificationMatch >= 90) strengths.push(`${driver.name.split(" ")[0]} holds the relevant certification`)
  if (factors.costMargin >= 60) strengths.push(`comes in under the quoted rate`)

  const base = strengths.length
    ? `This ${typeLabels[vehicle.type].toLowerCase()} ${strengths.join(", ")}.`
    : `This ${typeLabels[vehicle.type].toLowerCase()} is available and meets the request's requirements.`
  const warningText = warnings.length ? ` ${warnings.map((w) => w.label).join(". ")}.` : ""
  return base + warningText
}

function breakdownFor(vehicle: ApiVehicle, distanceKm: number, cost: number): [string, string][] {
  const t = (key: string, opts?: Record<string, unknown>) => i18n.t(key, { ns: "matchAssign", ...opts })
  const rows: [string, string][] = [[t("Distance · {{km}} km (estimated)", { km: distanceKm }), `≈ ₹${Math.round(cost * 0.7).toLocaleString("en-IN")}`]]
  if (vehicle.type === "reefer") rows.push([t("Reefer unit surcharge"), t("included")])
  rows.push([t("Driver cost & overheads"), `≈ ₹${Math.round(cost * 0.3).toLocaleString("en-IN")}`])
  return rows
}

function specsFor(vehicle: ApiVehicle): [string, string][] {
  const t = (key: string, opts?: Record<string, unknown>) => i18n.t(key, { ns: "matchAssign", ...opts })
  const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-GB", { month: "short", year: "numeric" }) : "—")
  return [
    [t("Reg. expiry"), fmt(vehicle.rcExpiry)],
    [t("Permit"), `${vehicle.permitType} · ${fmt(vehicle.permitExpiry)}`],
    [t("Fitness"), t("Valid to {{date}}", { date: fmt(vehicle.fitnessExpiry) })],
    [t("Odometer"), vehicle.lastOdo != null ? `${vehicle.lastOdo.toLocaleString("en-IN")} km` : "—"],
    ...(vehicle.tempRange ? ([[t("Reefer temp"), vehicle.tempRange]] as [string, string][]) : []),
    [t("GPS"), vehicle.gps ? t("Live") : t("Not fitted")],
  ]
}

function mapCandidate(c: ApiCandidate, quoted: number, pickupIso: string, rank: number): MatchRecommendation {
  const now = new Date()
  return {
    id: c.vehicle.id,
    driverId: c.driver.id,
    rank,
    score: 0, // recomputed client-side from `factors` via computeMatchScore + live Settings weights
    factors: c.factors,
    plate: c.vehicle.regNo,
    type: c.vehicle.type,
    typeName: typeLabels[c.vehicle.type],
    capacity: `${c.vehicle.maxWeight} t · ${c.vehicle.maxVolume} m³`,
    driver: c.driver.name,
    initials: initials(c.driver.name),
    certs: certsFor(c.driver, now),
    slot: slotText(pickupIso, c.distanceKm),
    slotFit: slotFitFor(pickupIso, c.distanceKm),
    explanation: explanationFor(c.vehicle, c.driver, c.factors, c.warnings),
    cost: c.cost,
    quoted,
    breakdown: breakdownFor(c.vehicle, c.distanceKm, c.cost),
    warnings: c.warnings,
    driverMeta: c.driver.phone,
    confidenceNote: c.warnings.length
      ? i18n.t("Some caveats — review before assigning", { ns: "matchAssign" })
      : i18n.t("Strong on all criteria", { ns: "matchAssign" }),
    slotNote: `Estimated ${c.distanceKm} km trip at ~${AVG_SPEED_KMPH} km/h average speed (heuristic — no live telemetry).`,
    specs: specsFor(c.vehicle),
    lat: c.vehicle.locationLat,
    lng: c.vehicle.locationLng,
    distanceKm: c.distanceKm,
  }
}

export async function getRequestSummary(requestId: string): Promise<RequestSummary> {
  const r = await getRequest(requestId)
  const quoted = r.budget ?? r.rate
  const hasCoords = r.originLat != null && r.originLng != null && r.destLat != null && r.destLng != null

  // Real driving route (OSRM) when it resolves; falls back to the haversine × 1.3 heuristic
  // estimate otherwise — never blocks the summary on a routing-service hiccup.
  const route = hasCoords
    ? await getRoute({ lat: r.originLat!, lng: r.originLng! }, { lat: r.destLat!, lng: r.destLng! }).catch(() => null)
    : null

  const distance = route
    ? `${Math.round(route.distanceKm)} km`
    : hasCoords
      ? `~${Math.round(haversineKm({ lat: r.originLat!, lng: r.originLng! }, { lat: r.destLat!, lng: r.destLng! }) * ROAD_DISTANCE_FACTOR)} km (estimated)`
      : `~${ASSUMED_TRIP_DISTANCE_KM} km (estimated)`

  return {
    reqId: `REQ-${r.id.slice(-6).toUpperCase()}`,
    client: r.clientName,
    contact: r.contactPerson,
    phone: r.phone,
    cargo: r.cargoDesc,
    cargoShort: `${r.weight} ${r.weightUnit} · ${r.category}`,
    weight: `${r.weight} ${r.weightUnit}`,
    volume: r.volume != null ? `≈ ${r.volume} ${r.volumeUnit === "cbm" ? "m³" : "ft³"}` : "—",
    pickup: r.origin,
    drop: r.dest,
    distance,
    pickupTime: formatPickup(r.pickup),
    deliverBy: r.deliveryDT ? formatPickup(r.deliveryDT) : (r.deliveryWindow ?? i18n.t("Flexible", { ns: "matchAssign" })),
    quoted: quoted != null ? `₹${quoted.toLocaleString("en-IN")}` : "—",
    notes: r.specialNotes || "—",
    categories: r.categories,
    originLat: r.originLat,
    originLng: r.originLng,
    destLat: r.destLat,
    destLng: r.destLng,
    routeGeometry: route?.geometry ?? null,
  }
}

export interface CandidatesResult {
  recommendations: MatchRecommendation[]
  excluded: ExcludedCandidate[]
  pickup: string
}

export async function getCandidates(requestId: string): Promise<CandidatesResult> {
  const [request, res] = await Promise.all([getRequest(requestId), apiGet<ApiCandidatesResponse>(`/api/requests/${requestId}/candidates`)])
  const quoted = request.budget ?? request.rate ?? 0
  return {
    recommendations: res.recommendations.map((c, i) => mapCandidate(c, quoted, request.pickup, i + 1)),
    excluded: res.excluded,
    pickup: request.pickup,
  }
}

export interface ConfirmMatchPayload {
  vehicleId: string
  driverId: string
  scoreSnapshot: Record<string, unknown>
  cost: number
  isOverride: boolean
  overrideReason?: string | null
}

export async function confirmMatch(requestId: string, payload: ConfirmMatchPayload) {
  return apiPost(`/api/requests/${requestId}/match`, payload)
}
