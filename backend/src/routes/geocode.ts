import { Router } from "express"
import { asyncHandler } from "../lib/asyncHandler.js"
import { geocodeSearchLimiter, routeLimiter } from "../middleware/rateLimit.js"
import { getRoute, reverseGeocodeAddress, searchAddresses } from "../lib/geocoding.js"

export const geocodeRouter = Router()

// Backs the address-autocomplete dropdown (Request origin/dest, Vehicle location) — read-only
// reference lookup available to any authenticated user, not gated behind a module permission
// since both Requests and Fleet forms need it. searchAddresses never throws, so this always
// responds 200 even when Nominatim itself is unreachable — the dropdown just shows no results.
geocodeRouter.get(
  "/search",
  geocodeSearchLimiter,
  asyncHandler(async (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q : ""
    const results = await searchAddresses(q)
    res.json({ results })
  })
)

// Backs the interactive map preview's "drag the pin / click the map" flow — shares
// geocodeSearchLimiter's global bucket since it hits the same rate-limited Nominatim server.
geocodeRouter.get(
  "/reverse",
  geocodeSearchLimiter,
  asyncHandler(async (req, res) => {
    const lat = Number(req.query.lat)
    const lng = Number(req.query.lng)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      res.json({ label: null })
      return
    }
    const label = await reverseGeocodeAddress(lat, lng)
    res.json({ label })
  })
)

// Backs the Match & Assign map's real route line + "Total route distance" figure — real driving
// distance/duration/path via OSRM, replacing the haversine-based estimate wherever it resolves.
geocodeRouter.get(
  "/route",
  routeLimiter,
  asyncHandler(async (req, res) => {
    const originLat = Number(req.query.originLat)
    const originLng = Number(req.query.originLng)
    const destLat = Number(req.query.destLat)
    const destLng = Number(req.query.destLng)
    if (![originLat, originLng, destLat, destLng].every(Number.isFinite)) {
      res.json({ route: null })
      return
    }
    const route = await getRoute({ lat: originLat, lng: originLng }, { lat: destLat, lng: destLng })
    res.json({ route })
  })
)
