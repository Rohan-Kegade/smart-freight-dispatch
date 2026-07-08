import { defaultSettings } from "@/lib/mock-data/settings"
import type { UserAccount } from "@/types/settings"
import type { Organization, OrgSize } from "@/types/organization"

/**
 * MOCK AUTH SERVICE — stands in for a real backend/auth provider.
 *
 * The backend (see /backend) currently has no User/Organization model, no session/JWT
 * handling and no auth routes — only Vehicle/Driver CRUD. Until that exists, this fakes
 * the network round trip against in-memory arrays. Functions keep the shape a real API
 * client would have (async, throws on failure) so swapping this file for real `fetch`
 * calls to a future `/api/auth/*` endpoint is a same-signature diff — nothing above this
 * file (AuthContext, the login/signup forms) should need to change.
 *
 * MULTI-TENANCY NOTE: `Organization` exists here only to make signup structurally
 * realistic. Nothing else in the app is tenant-scoped yet — Client/Vehicle/Driver/
 * ScheduledRoute/Settings services have no `organizationId` field and read/write a single
 * global mock dataset. A newly signed-up org's admin will authenticate fine, but every
 * other module still shows the same seeded "Fleetline Logistics" demo data regardless of
 * which org they signed up as. Deferred deliberately (see project memory) — retrofitting
 * `organizationId` onto Client/ScheduledRoute/Settings' services, and introducing a
 * service layer for Vehicle/Driver (which currently have none, just page-local mock
 * arrays) is the follow-up this flags.
 */

interface DemoAccount {
  email: string
  password: string
  user: UserAccount
}

const demoAccounts: DemoAccount[] = [
  {
    email: "priya.deshmukh@fleetline.in",
    password: "fleetline123",
    user: { id: "U-001", name: "Priya Deshmukh", email: "priya.deshmukh@fleetline.in", role: "Super Admin", status: "active", lastLogin: "2026-07-08T09:12:00" },
  },
  {
    email: "rahul.kagne@fleetline.in",
    password: "fleetline123",
    user: { id: "U-002", name: "Rahul Kagne", email: "rahul.kagne@fleetline.in", role: "Dispatcher", status: "active", lastLogin: "2026-07-08T08:45:00" },
  },
]

// Newly-created organizations from signup — kept separate from settingsService's single
// demo org on purpose (see MULTI-TENANCY NOTE above).
const organizations: Organization[] = []

// Company names that should read as "already taken" in the mock duplicate-name check.
const takenCompanyNames = [defaultSettings.company.companyName]

function settle<T>(value: T, ms = 700): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

export interface LoginResult {
  user: UserAccount
  token: string
}

export async function login(email: string, password: string): Promise<LoginResult> {
  await settle(undefined)
  const account = demoAccounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase())
  // Deliberately the same error for "no such account" and "wrong password" — never reveal which.
  if (!account || account.password !== password) {
    throw new Error("Invalid email or password")
  }
  if (account.user.status === "invited") {
    throw new Error("Please verify your email before signing in — check your inbox for the verification link.")
  }
  return { user: account.user, token: `mock-token.${account.user.id}.${Date.now()}` }
}

export async function requestPasswordReset(_email: string): Promise<void> {
  await settle(undefined)
  // Always resolves regardless of whether the email matches an account — the caller
  // shows the same generic "if an account exists…" message either way.
}

export interface CompanyDetailsInput {
  companyName: string
  industry: string
  size: OrgSize | ""
  country: string
}

export interface AdminDetailsInput {
  fullName: string
  email: string
  phone: string
  password: string
}

export interface SignUpResult {
  organization: Organization
  user: UserAccount
}

export async function checkCompanyNameAvailable(companyName: string): Promise<boolean> {
  await settle(undefined, 400)
  const name = companyName.trim().toLowerCase()
  return !takenCompanyNames.some((n) => n.toLowerCase() === name) && !organizations.some((o) => o.companyName.toLowerCase() === name)
}

export async function checkEmailAvailable(email: string): Promise<boolean> {
  await settle(undefined, 400)
  return !demoAccounts.some((a) => a.email.toLowerCase() === email.trim().toLowerCase())
}

export async function signUp(company: CompanyDetailsInput, admin: AdminDetailsInput): Promise<SignUpResult> {
  await settle(undefined, 900)

  if (demoAccounts.some((a) => a.email.toLowerCase() === admin.email.trim().toLowerCase())) {
    throw new Error("An account with this email already exists. Try signing in instead.")
  }
  if (!(await checkCompanyNameAvailable(company.companyName))) {
    throw new Error("An organization with this name is already registered.")
  }

  const organization: Organization = {
    id: `ORG-${Date.now().toString().slice(-6)}`,
    companyName: company.companyName.trim(),
    industry: company.industry,
    size: company.size,
    country: company.country,
    createdAt: new Date().toISOString(),
    subscriptionStatus: "trial",
    plan: "trial",
  }
  organizations.push(organization)

  // "invited" doubles as "email not yet verified" here — see login()'s check above.
  const user: UserAccount = {
    id: `U-${Date.now().toString().slice(-6)}`,
    name: admin.fullName.trim(),
    email: admin.email.trim(),
    role: "Super Admin",
    status: "invited",
    lastLogin: null,
  }
  demoAccounts.push({ email: user.email, password: admin.password, user })

  return { organization, user }
}

export async function resendVerificationEmail(email: string): Promise<void> {
  await settle(undefined, 500)
  // Mocked — a real implementation would re-trigger the provider's transactional email.
}

/** Simulates the user clicking the emailed verification link. */
export async function verifyEmail(userId: string): Promise<LoginResult> {
  await settle(undefined, 600)
  const account = demoAccounts.find((a) => a.user.id === userId)
  if (!account) throw new Error("Verification link is invalid or has expired.")
  account.user = { ...account.user, status: "active", lastLogin: new Date().toISOString() }
  return { user: account.user, token: `mock-token.${account.user.id}.${Date.now()}` }
}
