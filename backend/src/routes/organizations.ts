import { Router } from "express"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"

export const organizationsRouter = Router()

organizationsRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const organizations = await prisma.organization.findMany({
      select: { id: true, companyName: true },
      orderBy: { createdAt: "asc" },
    })
    res.json({ items: organizations })
  })
)
