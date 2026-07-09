import { Router } from "express"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"

export const usersRouter = Router()

usersRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const users = await prisma.user.findMany({
      select: { id: true, name: true },
      orderBy: { createdAt: "asc" },
    })
    res.json({ items: users })
  })
)
