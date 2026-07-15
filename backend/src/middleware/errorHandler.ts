import { Prisma } from "@prisma/client"
import type { NextFunction, Request, Response } from "express"
import { GeocodingError } from "../lib/geocoding.js"

export class NotFoundError extends Error {
  constructor(resource: string, id: string) {
    super(`${resource} ${id} not found`)
    this.name = "NotFoundError"
  }
}

export class BadRequestError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "BadRequestError"
  }
}

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({ error: "not_found", message: `No route for ${req.method} ${req.path}` })
}

function isPayloadTooLarge(err: unknown): boolean {
  return typeof err === "object" && err !== null && "type" in err && (err as { type?: unknown }).type === "entity.too.large"
}

// Postgres reports an ON DELETE/UPDATE RESTRICT violation as SQLSTATE 23001, which Prisma
// doesn't map to a typed P-code (that's reserved for the CASCADE-adjacent 23503) — it surfaces
// as PrismaClientUnknownRequestError instead, wrapping the raw driver message rather than
// exposing a stable `code`. Detected by message rather than type/code for that reason.
function isRestrictViolation(err: unknown): boolean {
  return err instanceof Prisma.PrismaClientUnknownRequestError && /violates RESTRICT setting of foreign key constraint/i.test(err.message)
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (isPayloadTooLarge(err)) {
    res.status(413).json({ error: "payload_too_large", message: "That upload is too large. Please use a file under 5MB." })
    return
  }

  if (err instanceof NotFoundError) {
    res.status(404).json({ error: "not_found", message: err.message })
    return
  }

  if (err instanceof BadRequestError) {
    res.status(400).json({ error: "bad_request", message: err.message })
    return
  }

  if (err instanceof GeocodingError) {
    res.status(502).json({
      error: "geocoding_unavailable",
      message: "We couldn't verify that location right now — the location lookup service isn't responding or the address couldn't be found. Please check the address and try again.",
    })
    return
  }

  if (isRestrictViolation(err)) {
    res.status(400).json({ error: "bad_request", message: "This record can't be changed because other records still depend on it" })
    return
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      const target = Array.isArray(err.meta?.target) ? err.meta.target.join(", ") : String(err.meta?.target ?? "field")
      res.status(409).json({ error: "conflict", message: `A record with this ${target} already exists` })
      return
    }
    if (err.code === "P2025") {
      res.status(404).json({ error: "not_found", message: "Record not found" })
      return
    }
    if (err.code === "P2003") {
      res.status(400).json({ error: "bad_request", message: "This record can't be changed because other records still depend on it" })
      return
    }
  }

  console.error(err)
  res.status(500).json({ error: "internal_error", message: "Something went wrong" })
}
