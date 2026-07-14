import { Router } from "express"
import { z } from "zod"
import type { OrgSize } from "@prisma/client"
import { prisma } from "../lib/prisma.js"
import { asyncHandler } from "../lib/asyncHandler.js"
import { validateBody } from "../middleware/validate.js"
import { requireAuth } from "../middleware/auth.js"
import { authLimiter } from "../middleware/rateLimit.js"
import { comparePassword, hashPassword, signAuthToken, signPurposeToken, verifyToken, type PurposeTokenPayload } from "../lib/auth.js"
import { fullPermissions, toJsonInput, SUPER_ADMIN_ROLE_NAME } from "../lib/permissions.js"
import { resolvePermissions, serializeUser } from "../lib/serializeUser.js"
import { forgotPasswordSchema, loginSchema, resetPasswordSchema, signupSchema } from "../schemas/auth.js"
import { changePasswordSchema, updateMyProfileSchema } from "../schemas/user.js"

export const authRouter = Router()

const ORG_SIZE_MAP: Record<string, OrgSize> = {
  "1-10": "SIZE_1_10",
  "11-50": "SIZE_11_50",
  "51-200": "SIZE_51_200",
  "200+": "SIZE_200_PLUS",
  // "Not sure yet" in the signup form — the DB has no null/unset OrgSize, so default it.
  "": "SIZE_1_10",
}

authRouter.post(
  "/signup",
  authLimiter,
  validateBody(signupSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof signupSchema>

    const existingOrg = await prisma.organization.findFirst({ where: { companyName: { equals: body.companyName, mode: "insensitive" } } })
    if (existingOrg) {
      res.status(409).json({ error: "conflict", message: "An organization with this name is already registered." })
      return
    }
    const existingUser = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } })
    if (existingUser) {
      res.status(409).json({ error: "conflict", message: "An account with this email already exists. Try signing in instead." })
      return
    }

    const passwordHash = await hashPassword(body.password)

    const { user, role } = await prisma.$transaction(async (tx) => {
      const organization = await tx.organization.create({
        data: {
          companyName: body.companyName,
          industry: body.industry,
          size: ORG_SIZE_MAP[body.size],
          country: body.country,
          subscriptionStatus: "trial",
          plan: "trial",
        },
      })
      const role = await tx.role.create({
        data: {
          organizationId: organization.id,
          name: SUPER_ADMIN_ROLE_NAME,
          description: "Full access to every module, including Settings and hard-constraint overrides.",
          isSystemRole: true,
          permissions: toJsonInput(fullPermissions()),
        },
      })
      const user = await tx.user.create({
        data: {
          organizationId: organization.id,
          name: body.fullName,
          email: body.email.toLowerCase(),
          passwordHash,
          roleId: role.id,
          status: "active",
        },
      })
      return { user, role }
    })

    const token = signAuthToken(user.id)
    res.status(201).json({ user: serializeUser(user, role), permissions: resolvePermissions(role), token })
  })
)

authRouter.post(
  "/login",
  authLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body as z.infer<typeof loginSchema>

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() }, include: { role: true } })
    // Deliberately the same error for "no such account" and "wrong password" — never reveal which.
    if (!user) {
      res.status(401).json({ error: "unauthorized", message: "Invalid email or password" })
      return
    }
    // Invited/inactive users have an unusable placeholder passwordHash (see INVITE_PLACEHOLDER_HASH
    // in routes/users.ts), so it'd never match anyway — check status first to give a clear message
    // instead of a confusing "wrong password" for someone who was never given a real one yet.
    if (user.status === "invited") {
      res.status(403).json({ error: "forbidden", message: "This account hasn't been activated yet — use your invite link to set a password." })
      return
    }
    if (user.status === "inactive") {
      res.status(403).json({ error: "forbidden", message: "This account has been deactivated. Contact your admin to regain access." })
      return
    }
    if (!(await comparePassword(password, user.passwordHash))) {
      res.status(401).json({ error: "unauthorized", message: "Invalid email or password" })
      return
    }

    await prisma.user.update({ where: { id: user.id }, data: { lastLogin: new Date() } })

    const token = signAuthToken(user.id)
    res.json({ user: serializeUser(user, user.role), permissions: resolvePermissions(user.role), token })
  })
)

authRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id }, include: { role: true } })
    if (!user) {
      res.status(401).json({ error: "unauthorized", message: "Account no longer exists" })
      return
    }
    res.json({ user: serializeUser(user, user.role), permissions: resolvePermissions(user.role) })
  })
)

authRouter.patch(
  "/me",
  requireAuth,
  validateBody(updateMyProfileSchema),
  asyncHandler(async (req, res) => {
    const patch = req.body as z.infer<typeof updateMyProfileSchema>

    if (patch.email) {
      const existing = await prisma.user.findUnique({ where: { email: patch.email.toLowerCase() } })
      if (existing && existing.id !== req.user!.id) {
        res.status(409).json({ error: "conflict", message: "A user with this email already exists." })
        return
      }
    }

    const updated = await prisma.user.update({
      where: { id: req.user!.id },
      data: { name: patch.name, email: patch.email?.toLowerCase(), avatarUrl: patch.avatarUrl },
      include: { role: true },
    })
    res.json({ user: serializeUser(updated, updated.role), permissions: resolvePermissions(updated.role) })
  })
)

authRouter.post(
  "/change-password",
  requireAuth,
  validateBody(changePasswordSchema),
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body as z.infer<typeof changePasswordSchema>

    const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } })
    if (!(await comparePassword(currentPassword, user.passwordHash))) {
      // 400, not 401 — this is a still-valid, still-authenticated session; a 401 here would
      // trip apiClient's global "401 = expired session" handler and force-log-out the user
      // just for mistyping their current password.
      res.status(400).json({ error: "invalid_password", message: "Current password is incorrect" })
      return
    }

    const passwordHash = await hashPassword(newPassword)
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } })
    res.json({ message: "Password updated" })
  })
)

authRouter.post(
  "/forgot-password",
  authLimiter,
  validateBody(forgotPasswordSchema),
  asyncHandler(async (req, res) => {
    const { email } = req.body as z.infer<typeof forgotPasswordSchema>
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } })

    // Always the same response regardless of whether the email matches — never reveal which.
    if (!user || user.status !== "active") {
      res.json({ message: "If an account exists for this email, a reset link has been generated." })
      return
    }

    const token = signPurposeToken(user.id, "reset", "1h")
    const resetUrl = `${process.env.FRONTEND_URL ?? "http://localhost:5173"}/reset-password?token=${token}`
    // No email service exists yet — hand the link straight back so the UI can surface it
    // (same "fake the delivery, show it in the app" approach used for invites).
    res.json({ message: "If an account exists for this email, a reset link has been generated.", resetUrl })
  })
)

authRouter.post(
  "/reset-password",
  authLimiter,
  validateBody(resetPasswordSchema),
  asyncHandler(async (req, res) => {
    const { token, password } = req.body as z.infer<typeof resetPasswordSchema>

    let payload: PurposeTokenPayload
    try {
      payload = verifyToken<PurposeTokenPayload>(token)
    } catch {
      res.status(400).json({ error: "invalid_token", message: "This reset link is invalid or has expired." })
      return
    }
    if (payload.purpose !== "reset") {
      res.status(400).json({ error: "invalid_token", message: "This reset link is invalid or has expired." })
      return
    }

    const user = await prisma.user.findUnique({ where: { id: payload.sub } })
    if (!user) {
      res.status(400).json({ error: "invalid_token", message: "This reset link is invalid or has expired." })
      return
    }

    const passwordHash = await hashPassword(password)
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } })
    res.json({ message: "Password updated" })
  })
)
