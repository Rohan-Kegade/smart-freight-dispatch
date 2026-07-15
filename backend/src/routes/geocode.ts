import { Router } from "express"
import { asyncHandler } from "../lib/asyncHandler.js"
import { geocodeSearchLimiter } from "../middleware/rateLimit.js"
import { searchAddresses } from "../lib/geocoding.js"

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
