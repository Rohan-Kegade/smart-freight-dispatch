import type { AuthUser } from "@/types/auth"

/**
 * MOCK AUTH SERVICE — stands in for a real backend/auth provider.
 *
 * The backend (see /backend) currently has no User model, no session/JWT handling and
 * no auth routes — only Vehicle/Driver CRUD. Until that exists, this fakes the network
 * round trip against a small hardcoded account list. `login`/`requestPasswordReset` keep
 * the shape a real API client would have (async, throws on failure) so swapping this
 * file for real `fetch` calls to a future `/api/auth/*` endpoint is a same-signature diff
 * — nothing above this file (AuthContext, the login form) should need to change.
 */

interface DemoAccount {
  email: string
  password: string
  user: AuthUser
}

const demoAccounts: DemoAccount[] = [
  { email: "priya.deshmukh@fleetline.in", password: "fleetline123", user: { id: "U-001", name: "Priya Deshmukh", email: "priya.deshmukh@fleetline.in", role: "Super Admin" } },
  { email: "rahul.kagne@fleetline.in", password: "fleetline123", user: { id: "U-002", name: "Rahul Kagne", email: "rahul.kagne@fleetline.in", role: "Dispatcher" } },
]

function settle<T>(value: T, ms = 700): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

export interface LoginResult {
  user: AuthUser
  token: string
}

export async function login(email: string, password: string): Promise<LoginResult> {
  await settle(undefined)
  const account = demoAccounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase())
  // Deliberately the same error for "no such account" and "wrong password" — never reveal which.
  if (!account || account.password !== password) {
    throw new Error("Invalid email or password")
  }
  return { user: account.user, token: `mock-token.${account.user.id}.${Date.now()}` }
}

export async function requestPasswordReset(_email: string): Promise<void> {
  await settle(undefined)
  // Always resolves regardless of whether the email matches an account — the caller
  // shows the same generic "if an account exists…" message either way.
}
