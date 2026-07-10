import bcrypt from "bcryptjs"
import jwt, { type SignOptions } from "jsonwebtoken"

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error("JWT_SECRET is not set")
  return secret
}

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10)
}

export function comparePassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash)
}

export interface SessionTokenPayload {
  sub: string
  purpose: "session"
}

export interface PurposeTokenPayload {
  sub: string
  purpose: "invite" | "reset"
}

export function signAuthToken(userId: string): string {
  return jwt.sign({ sub: userId, purpose: "session" } satisfies SessionTokenPayload, jwtSecret(), { expiresIn: "7d" })
}

export function signPurposeToken(userId: string, purpose: "invite" | "reset", expiresIn: SignOptions["expiresIn"]): string {
  return jwt.sign({ sub: userId, purpose } satisfies PurposeTokenPayload, jwtSecret(), { expiresIn })
}

export function verifyToken<T>(token: string): T {
  return jwt.verify(token, jwtSecret()) as T
}
