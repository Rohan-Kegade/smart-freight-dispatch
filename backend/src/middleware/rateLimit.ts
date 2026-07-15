import { ipKeyGenerator, rateLimit } from "express-rate-limit"

const handler: import("express-rate-limit").Options["handler"] = (req, res, _next, options) => {
  res.status(429).json({
    error: "rate_limited",
    message: "Too many requests. Please slow down and try again shortly.",
    retryAfter: Math.ceil(options.windowMs / 1000),
  })
}

// Baseline for every /api request. Generous enough for normal UI usage (list pages poll/refetch
// on every filter change) while still stopping runaway scripts and scraping.
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
})

// Login/signup/password-reset — the classic brute-force targets. Keyed on IP *and* the email in
// the body so one attacker can't lock out every other user behind the same NAT/office IP, and one
// attacker can't dodge the limit by cycling emails from a fixed IP.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => {
    const email = typeof req.body?.email === "string" ? req.body.email.toLowerCase() : ""
    return `${ipKeyGenerator(req.ip ?? "")}:${email}`
  },
  handler,
})

// /api/requests/parse and /api/requests/transcribe both call the Gemini API, whose free tier caps
// out around 20 req/min *total* — not per user. Keyed per-organization (falling back to IP for the
// rare unauthenticated case) so one org's AI usage can't starve another, and capped comfortably
// under the Gemini ceiling so a burst here fails fast with a clear message instead of surfacing a
// confusing 429 from Gemini itself.
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 12,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.organizationId ?? ipKeyGenerator(req.ip ?? ""),
  handler,
})

// /api/geocode/search proxies Nominatim, whose usage policy caps the *whole app's* public-server
// usage at 1 request/second — a shared-egress-IP constraint, not a per-org one like aiLimiter, so
// this is keyed globally (every request maps to the same bucket) rather than per-organization.
export const geocodeSearchLimiter = rateLimit({
  windowMs: 1000,
  limit: 1,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: () => "global",
  handler,
})

// /api/geocode/route proxies OSRM's public demo routing server — a separate service from
// Nominatim with its own "be a good citizen" usage expectations, so this gets its own global
// bucket rather than sharing geocodeSearchLimiter's. The RouteCache lookup in geocoding.ts means
// this limit only bites on first-time (cache-miss) origin/dest pairs.
export const routeLimiter = rateLimit({
  windowMs: 1000,
  limit: 1,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: () => "global",
  handler,
})
