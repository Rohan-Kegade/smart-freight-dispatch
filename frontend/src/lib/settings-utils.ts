import i18n from "@/i18n"
import type { ComplianceThresholds, MatchingWeights, ModulePermissions, PermissionModule } from "@/types/settings"

export function weightsSum(w: MatchingWeights): number {
  return Object.values(w).reduce((a, b) => a + b, 0)
}

/** Rescales weights to sum to exactly 100, rounding to whole numbers and dumping any rounding drift onto the largest weight. */
export function normalizeWeights(w: MatchingWeights): MatchingWeights {
  const sum = weightsSum(w)
  if (sum === 0) return w
  const entries = Object.entries(w) as [keyof MatchingWeights, number][]
  const rounded = entries.map(([k, v]) => [k, Math.round((v / sum) * 100)] as [keyof MatchingWeights, number])
  const diff = 100 - rounded.reduce((a, [, v]) => a + v, 0)
  if (diff !== 0 && rounded.length) {
    const idx = rounded.reduce((maxI, cur, i, arr) => (cur[1] > arr[maxI][1] ? i : maxI), 0)
    rounded[idx] = [rounded[idx][0], rounded[idx][1] + diff]
  }
  return Object.fromEntries(rounded) as MatchingWeights
}

export function maskApiKey(key: string): string {
  if (!key) return ""
  if (key.length <= 8) return "•".repeat(key.length)
  return `${key.slice(0, 4)}${"•".repeat(Math.max(4, key.length - 8))}${key.slice(-4)}`
}

export function formatLastLogin(iso: string | null): string {
  if (!iso) return i18n.t("Never", { ns: "settings" })
  return new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
}

export function togglePermission(
  permissions: Record<PermissionModule, ModulePermissions>,
  module: PermissionModule,
  key: keyof ModulePermissions
): Record<PermissionModule, ModulePermissions> {
  return { ...permissions, [module]: { ...permissions[module], [key]: !permissions[module][key] } }
}

export interface CompanyProfileErrors {
  companyName?: string
  registeredAddress?: string
  gstin?: string
  contactEmail?: string
  contactPhone?: string
}

export function validateCompanyProfile(f: { companyName: string; registeredAddress: string; gstin: string; contactEmail: string; contactPhone: string }): CompanyProfileErrors {
  const e: CompanyProfileErrors = {}
  if (!f.companyName.trim()) e.companyName = i18n.t("Company name is required", { ns: "settings" })
  if (!f.registeredAddress.trim()) e.registeredAddress = i18n.t("Registered address is required", { ns: "settings" })
  if (f.gstin && !/^[0-9A-Z]{15}$/.test(f.gstin)) e.gstin = i18n.t("GSTIN should be 15 alphanumeric characters", { ns: "settings" })
  if (!f.contactEmail.trim() || !/^\S+@\S+\.\S+$/.test(f.contactEmail)) e.contactEmail = i18n.t("Enter a valid email", { ns: "settings" })
  if (!f.contactPhone.trim()) e.contactPhone = i18n.t("Contact phone is required", { ns: "settings" })
  return e
}

export interface MyProfileErrors {
  name?: string
  email?: string
}

export function validateMyProfile(f: { name: string; email: string }): MyProfileErrors {
  const e: MyProfileErrors = {}
  if (!f.name.trim()) e.name = i18n.t("Name is required", { ns: "settings" })
  if (!f.email.trim() || !/^\S+@\S+\.\S+$/.test(f.email)) e.email = i18n.t("Enter a valid email", { ns: "settings" })
  return e
}

export interface ChangePasswordErrors {
  currentPassword?: string
  newPassword?: string
  confirmPassword?: string
}

export function validateChangePassword(f: { currentPassword: string; newPassword: string; confirmPassword: string }): ChangePasswordErrors {
  const e: ChangePasswordErrors = {}
  if (!f.currentPassword) e.currentPassword = i18n.t("Current password is required", { ns: "settings" })
  if (f.newPassword.length < 8) e.newPassword = i18n.t("Must be at least 8 characters", { ns: "settings" })
  else if (!/[0-9]/.test(f.newPassword)) e.newPassword = i18n.t("Must include at least one number", { ns: "settings" })
  if (f.confirmPassword !== f.newPassword) e.confirmPassword = i18n.t("Passwords don't match", { ns: "settings" })
  return e
}

export interface NewUserErrors {
  name?: string
  email?: string
}

export function validateNewUser(f: { name: string; email: string }): NewUserErrors {
  const e: NewUserErrors = {}
  if (!f.name.trim()) e.name = i18n.t("Name is required", { ns: "settings" })
  if (!f.email.trim() || !/^\S+@\S+\.\S+$/.test(f.email)) e.email = i18n.t("Enter a valid email", { ns: "settings" })
  return e
}

export interface NewRoleErrors {
  name?: string
}

export function validateNewRole(f: { name: string }, existingNames: string[]): NewRoleErrors {
  const e: NewRoleErrors = {}
  const name = f.name.trim()
  if (!name) e.name = i18n.t("Role name is required", { ns: "settings" })
  else if (existingNames.some((n) => n.toLowerCase() === name.toLowerCase())) e.name = i18n.t("A role with this name already exists", { ns: "settings" })
  return e
}

export interface ComplianceErrors {
  documentExpiryWarningDays?: string
  maxDutyHoursPerDay?: string
  maxDutyHoursPerWeek?: string
  mandatoryRestHoursAfterDuty?: string
  delayedSlaMinutes?: string
}

export function validateCompliance(f: ComplianceThresholds): ComplianceErrors {
  const e: ComplianceErrors = {}
  if (f.documentExpiryWarningDays <= 0) e.documentExpiryWarningDays = i18n.t("Must be a positive number of days", { ns: "settings" })
  if (f.maxDutyHoursPerDay <= 0 || f.maxDutyHoursPerDay > 24) e.maxDutyHoursPerDay = i18n.t("Enter hours between 1 and 24", { ns: "settings" })
  if (f.maxDutyHoursPerWeek <= 0 || f.maxDutyHoursPerWeek < f.maxDutyHoursPerDay) e.maxDutyHoursPerWeek = i18n.t("Weekly limit must be at least the daily limit", { ns: "settings" })
  if (f.mandatoryRestHoursAfterDuty < 0 || f.mandatoryRestHoursAfterDuty > 24) e.mandatoryRestHoursAfterDuty = i18n.t("Enter hours between 0 and 24", { ns: "settings" })
  if (f.delayedSlaMinutes <= 0) e.delayedSlaMinutes = i18n.t("Must be a positive number of minutes", { ns: "settings" })
  return e
}
