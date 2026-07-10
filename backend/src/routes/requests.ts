import { Router } from "express"
import type { Prisma } from "@prisma/client"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"
import { requirePermission } from "../middleware/auth.js"
import { cargoCategorySchema, requestPrioritySchema, requestStatusSchema } from "../schemas/request.js"

export const requestsRouter = Router()

const requestInclude = {
  client: { select: { id: true, companyName: true } },
  vehicle: { select: { id: true, regNo: true } },
  driver: { select: { id: true, name: true } },
} satisfies Prisma.TransportRequestInclude

requestsRouter.get(
  "/",
  requirePermission("requests", "view"),
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1)
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 20))
    const { search } = req.query
    const status = requestStatusSchema.safeParse(req.query.status)
    const priority = requestPrioritySchema.safeParse(req.query.priority)
    const category = cargoCategorySchema.safeParse(req.query.category)

    const where: Prisma.TransportRequestWhereInput = { organizationId: req.user!.organizationId }
    if (status.success) where.status = status.data
    if (priority.success) where.priority = priority.data
    if (category.success) where.category = category.data
    if (req.query.recurring === "true") where.recurring = true
    if (req.query.recurring === "false") where.recurring = false
    if (req.query.delayed === "true") where.delayed = true
    if (req.query.delayed === "false") where.delayed = false
    if (typeof search === "string" && search.trim()) {
      where.OR = [
        { clientName: { contains: search, mode: "insensitive" } },
        { contactPerson: { contains: search, mode: "insensitive" } },
        { origin: { contains: search, mode: "insensitive" } },
        { dest: { contains: search, mode: "insensitive" } },
      ]
    }

    // statusCounts is a global tally (independent of the current status/search/etc. filters)
    // so the UI can show all-status tab counts alongside a filtered page of results.
    const [items, total, statusGroups] = await Promise.all([
      prisma.transportRequest.findMany({
        where,
        include: requestInclude,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.transportRequest.count({ where }),
      prisma.transportRequest.groupBy({ by: ["status"], where: { organizationId: req.user!.organizationId }, _count: { _all: true } }),
    ])

    const statusCounts = Object.fromEntries(statusGroups.map((g) => [g.status, g._count._all]))

    res.json({ items, page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)), statusCounts })
  })
)
