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

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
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
