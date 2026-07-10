import { Router } from "express"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"
import { requireAuth } from "../middleware/auth.js"
import { NotFoundError } from "../middleware/errorHandler.js"

export const organizationsRouter = Router()

organizationsRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const organization = await prisma.organization.findUnique({
      where: { id: req.user!.organizationId },
      select: { id: true, companyName: true },
    })
    if (!organization) throw new NotFoundError("Organization", req.user!.organizationId)
    res.json(organization)
  })
)
