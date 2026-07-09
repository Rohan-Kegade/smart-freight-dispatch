import cors from "cors"
import express from "express"
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js"
import { vehiclesRouter } from "./routes/vehicles.js"
import { driversRouter } from "./routes/drivers.js"
import { clientsRouter } from "./routes/clients.js"
import { organizationsRouter } from "./routes/organizations.js"
import { requestsRouter } from "./routes/requests.js"

export function createApp() {
  const app = express()

  app.use(cors({ origin: process.env.CORS_ORIGIN ?? "*" }))
  app.use(express.json())

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" })
  })

  app.use("/api/vehicles", vehiclesRouter)
  app.use("/api/drivers", driversRouter)
  app.use("/api/clients", clientsRouter)
  app.use("/api/organizations", organizationsRouter)
  app.use("/api/requests", requestsRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
