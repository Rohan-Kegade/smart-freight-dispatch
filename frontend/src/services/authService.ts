import { apiGet, apiPost } from "@/services/apiClient"
import type { ModulePermissions, PermissionModule, UserAccount } from "@/types/settings"
import type { OrgSize } from "@/types/organization"

/**
 * Real auth — calls the backend's /api/auth/* routes. Backed by Organization/User/Role
 * tables in Postgres (see /backend/prisma/schema.prisma), not a mock anymore.
 */

export type PermissionMatrix = Record<PermissionModule, ModulePermissions>

export interface LoginResult {
  user: UserAccount
  permissions: PermissionMatrix
  token: string
}

export interface MeResult {
  user: UserAccount
  permissions: PermissionMatrix
}

export async function login(email: string, password: string): Promise<LoginResult> {
  return apiPost<LoginResult>("/api/auth/login", { email, password })
}

export async function getMe(): Promise<MeResult> {
  return apiGet<MeResult>("/api/auth/me")
}

export interface ForgotPasswordResult {
  message: string
  // No email service exists yet — the backend hands the reset link straight back so the UI
  // can surface it directly, same "fake the delivery, show it in the app" approach as invites.
  resetUrl?: string
}

export async function requestPasswordReset(email: string): Promise<ForgotPasswordResult> {
  return apiPost<ForgotPasswordResult>("/api/auth/forgot-password", { email })
}

export async function resetPassword(token: string, password: string): Promise<{ message: string }> {
  return apiPost("/api/auth/reset-password", { token, password })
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

export async function signUp(company: CompanyDetailsInput, admin: AdminDetailsInput): Promise<LoginResult> {
  return apiPost<LoginResult>("/api/auth/signup", {
    companyName: company.companyName,
    industry: company.industry,
    size: company.size,
    country: company.country,
    fullName: admin.fullName,
    email: admin.email,
    phone: admin.phone,
    password: admin.password,
  })
}
