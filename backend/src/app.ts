import cors from "cors"
import express from "express"
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js"
import { requireAuth, requireDriver } from "./middleware/auth.js"
import { apiLimiter } from "./middleware/rateLimit.js"
import { authRouter } from "./routes/auth.js"
import { rolesRouter } from "./routes/roles.js"
import { vehiclesRouter } from "./routes/vehicles.js"
import { driversRouter } from "./routes/drivers.js"
import { clientsRouter } from "./routes/clients.js"
import { organizationsRouter } from "./routes/organizations.js"
import { requestsRouter } from "./routes/requests.js"
import { scheduledRoutesRouter } from "./routes/scheduledRoutes.js"
import { usersRouter } from "./routes/users.js"
import { tripsRouter } from "./routes/trips.js"
import { tripExceptionsRouter } from "./routes/tripExceptions.js"
import { notificationsRouter } from "./routes/notifications.js"
import { organizationSettingsRouter } from "./routes/organizationSettings.js"
import { driverPortalRouter } from "./routes/driverPortal.js"
import { geocodeRouter } from "./routes/geocode.js"

export function createApp() {
  const app = express()

  app.use(cors({ origin: process.env.CORS_ORIGIN ?? "*" }))
  // Default 100kb is too small for the Company Profile logo upload, which sends a base64
  // data URI in the JSON body (inflates ~33% over the raw file size).
  app.use(express.json({ limit: "5mb" }))

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" })
  })

  // Blanket baseline for everything below — health check stays exempt so uptime monitors
  // never get throttled. Sensitive routes (login, AI parsing) layer a stricter limiter on
  // top of this one; see middleware/rateLimit.ts.
  app.use("/api", apiLimiter)

  // Public — individual routes inside decide what needs a session (e.g. GET /me does).
  app.use("/api/auth", authRouter)
  // Individual routes inside already apply requireAuth/requirePermission themselves.
  app.use("/api/users", usersRouter)
  app.use("/api/roles", rolesRouter)
  app.use("/api/organizations", organizationsRouter)

  app.use("/api/vehicles", requireAuth, vehiclesRouter)
  app.use("/api/drivers", requireAuth, driversRouter)
  app.use("/api/clients", requireAuth, clientsRouter)
  app.use("/api/requests", requireAuth, requestsRouter)
  app.use("/api/scheduled-routes", requireAuth, scheduledRoutesRouter)
  app.use("/api/trips", requireAuth, tripsRouter)
  app.use("/api/trip-exceptions", requireAuth, tripExceptionsRouter)
  app.use("/api/notifications", requireAuth, notificationsRouter)
  app.use("/api/organization-settings", requireAuth, organizationSettingsRouter)
  app.use("/api/driver-portal", requireAuth, requireDriver, driverPortalRouter)
  app.use("/api/geocode", requireAuth, geocodeRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
