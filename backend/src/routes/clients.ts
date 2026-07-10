import { Router } from "express"
import type { Prisma } from "@prisma/client"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"
import { NotFoundError } from "../middleware/errorHandler.js"
import { validateBody } from "../middleware/validate.js"
import { requirePermission } from "../middleware/auth.js"
import { clientStatusSchema, clientTypeSchema, createClientSchema, updateClientSchema } from "../schemas/client.js"

export const clientsRouter = Router()

const clientInclude = {
  additionalContacts: true,
  contract: { include: { rateCard: true } },
} satisfies Prisma.ClientInclude

clientsRouter.get(
  "/",
  requirePermission("clients", "view"),
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1)
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 20))
    const { search } = req.query
    const status = clientStatusSchema.safeParse(req.query.status)
    const clientType = clientTypeSchema.safeParse(req.query.clientType)

    const where: Prisma.ClientWhereInput = { organizationId: req.user!.organizationId }
    if (status.success) where.status = status.data
    if (clientType.success) where.clientType = clientType.data
    if (typeof search === "string" && search.trim()) {
      where.OR = [
        { companyName: { contains: search, mode: "insensitive" } },
        { primaryContactName: { contains: search, mode: "insensitive" } },
        { primaryContactPhone: { contains: search, mode: "insensitive" } },
        { gstin: { contains: search, mode: "insensitive" } },
      ]
    }

    const [items, total] = await Promise.all([
      prisma.client.findMany({
        where,
        include: clientInclude,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.client.count({ where }),
    ])

    res.json({ items, page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) })
  })
)

clientsRouter.get(
  "/:id",
  requirePermission("clients", "view"),
  asyncHandler(async (req, res) => {
    const client = await prisma.client.findFirst({
      where: { id: req.params.id, organizationId: req.user!.organizationId },
      include: clientInclude,
    })
    if (!client) throw new NotFoundError("Client", req.params.id)
    res.json(client)
  })
)

clientsRouter.post(
  "/",
  requirePermission("clients", "create"),
  validateBody(createClientSchema),
  asyncHandler(async (req, res) => {
    const { additionalContacts, contract, ...rest } = req.body

    const client = await prisma.client.create({
      data: {
        ...rest,
        organizationId: req.user!.organizationId,
        additionalContacts: { create: additionalContacts },
        contract: contract
          ? {
              create: {
                contractStartDate: contract.contractStartDate,
                contractEndDate: contract.contractEndDate,
                creditTermsDays: contract.creditTermsDays,
                preferredVehicleTypes: contract.preferredVehicleTypes,
                rateCard: { create: contract.rateCard },
              },
            }
          : undefined,
      },
      include: clientInclude,
    })
    res.status(201).json(client)
  })
)

clientsRouter.put(
  "/:id",
  requirePermission("clients", "edit"),
  validateBody(updateClientSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params
    const exists = await prisma.client.findFirst({ where: { id, organizationId: req.user!.organizationId }, select: { id: true } })
    if (!exists) throw new NotFoundError("Client", id)

    const { additionalContacts, contract, ...rest } = req.body

    const client = await prisma.$transaction(async (tx) => {
      // additionalContacts/contract are replace-wholesale when present, untouched when the key is absent.
      if (additionalContacts !== undefined) {
        await tx.clientContact.deleteMany({ where: { clientId: id } })
      }
      if (contract !== undefined) {
        await tx.contract.deleteMany({ where: { clientId: id } })
      }

      return tx.client.update({
        where: { id },
        data: {
          ...rest,
          additionalContacts: additionalContacts !== undefined ? { create: additionalContacts } : undefined,
          contract:
            contract
              ? {
                  create: {
                    contractStartDate: contract.contractStartDate,
                    contractEndDate: contract.contractEndDate,
                    creditTermsDays: contract.creditTermsDays,
                    preferredVehicleTypes: contract.preferredVehicleTypes,
                    rateCard: { create: contract.rateCard },
                  },
                }
              : undefined,
        },
        include: clientInclude,
      })
    })

    res.json(client)
  })
)

clientsRouter.delete(
  "/:id",
  requirePermission("clients", "delete"),
  asyncHandler(async (req, res) => {
    const exists = await prisma.client.findFirst({ where: { id: req.params.id, organizationId: req.user!.organizationId }, select: { id: true } })
    if (!exists) throw new NotFoundError("Client", req.params.id)

    await prisma.client.delete({ where: { id: req.params.id } })
    res.status(204).send()
  })
)
