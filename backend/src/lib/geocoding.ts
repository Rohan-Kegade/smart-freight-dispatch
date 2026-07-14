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

interface GoogleGeocodeResponse {
  status: string
  results: { geometry: { location: { lat: number; lng: number } } }[]
}

/** Resolves a free-text address to coordinates via Google's Geocoding API, cached by normalized
 *  address so repeated depot names / pickup addresses don't re-hit the API. Returns null (never
 *  throws) on a missing API key, a no-match, or any request failure — geocoding is an enrichment,
 *  not a requirement, so callers fall back to the flat-distance heuristic when it's unavailable. */
export async function geocodeAddress(address: string): Promise<LatLng | null> {
  const key = normalizeAddress(address)
  if (!key) return null

  const cached = await prisma.geocodeCache.findUnique({ where: { address: key } })
  if (cached) return { lat: cached.lat, lng: cached.lng }

  const apiKey = process.env.GOOGLE_MAPS_API_KEY
  if (!apiKey) return null

  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
    const res = await fetch(url)
    if (!res.ok) return null
    const data = (await res.json()) as GoogleGeocodeResponse
    if (data.status !== "OK" || !data.results[0]) return null

    const { lat, lng } = data.results[0].geometry.location
    await prisma.geocodeCache.upsert({
      where: { address: key },
      create: { address: key, lat, lng },
      update: { lat, lng },
    })
    return { lat, lng }
  } catch {
    return null
  }
}
