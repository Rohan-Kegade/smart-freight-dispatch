import { prisma } from "./prisma.js"

export interface LatLng {
  lat: number
  lng: number
}

// Straight-line (haversine) distance is a free, instant stand-in for real road distance — good
// enough for a matching-engine heuristic without paying for a routing API call on every match
// computation (computeMatches runs on every "Re-run matching" click and every candidates fetch).
// Actual road distance is reliably longer than straight-line, so a fixed correction factor
// approximates it; 1.3x is the standard rule-of-thumb multiplier used in logistics estimation.
export const ROAD_DISTANCE_FACTOR = 1.3
const EARTH_RADIUS_KM = 6371

export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const lat1 = (a.lat * Math.PI) / 180
  const lat2 = (b.lat * Math.PI) / 180
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h))
}

export function roadDistanceKm(a: LatLng, b: LatLng): number {
  return haversineKm(a, b) * ROAD_DISTANCE_FACTOR
}

function normalizeAddress(address: string): string {
  return address.trim().toLowerCase().replace(/\s+/g, " ")
}

interface NominatimResult {
  lat: string
  lon: string
  display_name: string
}

// Nominatim's usage policy requires a descriptive User-Agent identifying the app/contact,
// and caps public-server usage at 1 request/second — the GeocodeCache lookup above means
// that limit only applies to first-time (cache-miss) addresses.
const NOMINATIM_USER_AGENT = "SmartFreightDispatch/1.0"

/** Thrown when an address can't be resolved to coordinates, whether because Nominatim itself is
 *  unreachable/erroring or because it found no match — geocoding is now a hard requirement for
 *  vehicle/request locations, so callers let this propagate instead of falling back. */
export class GeocodingError extends Error {
  constructor(address: string, reason: string) {
    super(`Could not determine coordinates for "${address}": ${reason}`)
    this.name = "GeocodingError"
  }
}

/** Resolves a free-text address to coordinates via OpenStreetMap's Nominatim API, cached by
 *  normalized address so repeated depot names / pickup addresses don't re-hit the API. Throws
 *  GeocodingError if the address is empty, the lookup fails, or nothing matches. */
export async function geocodeAddress(address: string): Promise<LatLng> {
  const key = normalizeAddress(address)
  if (!key) throw new GeocodingError(address, "address is empty")

  const cached = await prisma.geocodeCache.findUnique({ where: { address: key } })
  if (cached) return { lat: cached.lat, lng: cached.lng }

  let res: Response
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(address)}`
    res = await fetch(url, { headers: { "User-Agent": NOMINATIM_USER_AGENT } })
  } catch (err) {
    throw new GeocodingError(address, `location service request failed (${err instanceof Error ? err.message : "network error"})`)
  }
  if (!res.ok) throw new GeocodingError(address, `location service returned ${res.status}`)

  const data = (await res.json()) as NominatimResult[]
  if (!data[0]) throw new GeocodingError(address, "no matching location found")

  const lat = Number(data[0].lat)
  const lng = Number(data[0].lon)
  await prisma.geocodeCache.upsert({
    where: { address: key },
    create: { address: key, lat, lng },
    update: { lat, lng },
  })
  return { lat, lng }
}

export interface AddressSuggestion {
  label: string
  lat: number
  lng: number
}

/** Proxies Nominatim's search endpoint for search-as-you-type autocomplete (a handful of
 *  candidates for a partial query) — distinct from geocodeAddress's single committed match.
 *  Never throws: this only backs an advisory dropdown, so any failure (empty query, network
 *  error, bad response) just yields no suggestions rather than interrupting the user's typing. */
export async function searchAddresses(query: string): Promise<AddressSuggestion[]> {
  const q = query.trim()
  if (!q) return []

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(q)}`
    const res = await fetch(url, { headers: { "User-Agent": NOMINATIM_USER_AGENT } })
    if (!res.ok) return []
    const data = (await res.json()) as NominatimResult[]
    return data.map((d) => ({ label: d.display_name, lat: Number(d.lat), lng: Number(d.lon) }))
  } catch {
    return []
  }
}

/** Trusts client-supplied coordinates (the user picked a suggestion from the autocomplete
 *  dropdown, so they're already known-good) with no network call; falls back to the hard-fail
 *  geocodeAddress when the caller didn't supply both, preserving today's safety net for any
 *  request that skips the dropdown (or a client that predates it). */
export async function resolvePoint(address: string, lat?: number | null, lng?: number | null): Promise<LatLng> {
  if (typeof lat === "number" && typeof lng === "number") return { lat, lng }
  return geocodeAddress(address)
}

interface NominatimReverseResult {
  display_name: string
}

/** Resolves a lat/lng back to a human-readable address via Nominatim's reverse endpoint — backs
 *  the interactive map's "drag the pin / click the map to set the exact location" flow. Never
 *  throws: like searchAddresses, a failure just means the address text field is left as-is while
 *  the coordinates (already known-good, coming straight from the map) still apply. */
export async function reverseGeocodeAddress(lat: number, lng: number): Promise<string | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
    const res = await fetch(url, { headers: { "User-Agent": NOMINATIM_USER_AGENT } })
    if (!res.ok) return null
    const data = (await res.json()) as NominatimReverseResult
    return data.display_name ?? null
  } catch {
    return null
  }
}

export interface RouteResult {
  distanceKm: number
  durationMin: number
  // [lat, lng] pairs along the actual road path, in travel order — ready for a Leaflet Polyline.
  geometry: [number, number][]
}

interface OsrmResponse {
  code: string
  routes?: {
    distance: number
    duration: number
    geometry: { coordinates: [number, number][] }
  }[]
}

// Rounded to ~1m precision — enough for cache hits on repeated lookups of the same pickup/drop
// pair without coordinate jitter (e.g. two geocodes of the same address that differ in the 7th
// decimal place) causing spurious cache misses.
function routeCacheKey(origin: LatLng, dest: LatLng): string {
  const r = (n: number) => n.toFixed(5)
  return `${r(origin.lat)},${r(origin.lng)}|${r(dest.lat)},${r(dest.lng)}`
}

/** Resolves the real driving route between two points via OSRM's public routing server (the
 *  routing counterpart to Nominatim in the same OpenStreetMap ecosystem — also free, no API key,
 *  same "be a good citizen about request volume" deal). Cached by rounded origin/dest pair so a
 *  request's route isn't re-fetched on every page load. Never throws: routing is a nice-to-have
 *  on top of the haversine-based estimate every caller already falls back to, so any failure
 *  (network error, no route found, OSRM demo server overloaded) just yields null. */
export async function getRoute(origin: LatLng, dest: LatLng): Promise<RouteResult | null> {
  const key = routeCacheKey(origin, dest)
  const cached = await prisma.routeCache.findUnique({ where: { key } })
  if (cached) return { distanceKm: cached.distanceKm, durationMin: cached.durationMin, geometry: cached.geometry as [number, number][] }

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${dest.lng},${dest.lat}?overview=full&geometries=geojson`
    const res = await fetch(url, { headers: { "User-Agent": NOMINATIM_USER_AGENT } })
    if (!res.ok) return null
    const data = (await res.json()) as OsrmResponse
    const route = data.routes?.[0]
    if (data.code !== "Ok" || !route) return null

    const distanceKm = route.distance / 1000
    const durationMin = route.duration / 60
    const geometry: [number, number][] = route.geometry.coordinates.map(([lng, lat]) => [lat, lng])

    await prisma.routeCache.upsert({
      where: { key },
      create: { key, distanceKm, durationMin, geometry },
      update: { distanceKm, durationMin, geometry },
    })
    return { distanceKm, durationMin, geometry }
  } catch {
    return null
  }
}
