import { Prisma } from "@prisma/client"
import type { NextFunction, Request, Response } from "express"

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
  }

  console.error(err)
  res.status(500).json({ error: "internal_error", message: "Something went wrong" })
}
