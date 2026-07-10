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
  if (!iso) return "Never"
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
  if (!f.companyName.trim()) e.companyName = "Company name is required"
  if (!f.registeredAddress.trim()) e.registeredAddress = "Registered address is required"
  if (f.gstin && !/^[0-9A-Z]{15}$/.test(f.gstin)) e.gstin = "GSTIN should be 15 alphanumeric characters"
  if (!f.contactEmail.trim() || !/^\S+@\S+\.\S+$/.test(f.contactEmail)) e.contactEmail = "Enter a valid email"
  if (!f.contactPhone.trim()) e.contactPhone = "Contact phone is required"
  return e
}

export interface NewUserErrors {
  name?: string
  email?: string
}

export function validateNewUser(f: { name: string; email: string }): NewUserErrors {
  const e: NewUserErrors = {}
  if (!f.name.trim()) e.name = "Name is required"
  if (!f.email.trim() || !/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email"
  return e
}

export interface NewRoleErrors {
  name?: string
}

export function validateNewRole(f: { name: string }, existingNames: string[]): NewRoleErrors {
  const e: NewRoleErrors = {}
  const name = f.name.trim()
  if (!name) e.name = "Role name is required"
  else if (existingNames.some((n) => n.toLowerCase() === name.toLowerCase())) e.name = "A role with this name already exists"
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
  if (f.documentExpiryWarningDays <= 0) e.documentExpiryWarningDays = "Must be a positive number of days"
  if (f.maxDutyHoursPerDay <= 0 || f.maxDutyHoursPerDay > 24) e.maxDutyHoursPerDay = "Enter hours between 1 and 24"
  if (f.maxDutyHoursPerWeek <= 0 || f.maxDutyHoursPerWeek < f.maxDutyHoursPerDay) e.maxDutyHoursPerWeek = "Weekly limit must be at least the daily limit"
  if (f.mandatoryRestHoursAfterDuty < 0 || f.mandatoryRestHoursAfterDuty > 24) e.mandatoryRestHoursAfterDuty = "Enter hours between 0 and 24"
  if (f.delayedSlaMinutes <= 0) e.delayedSlaMinutes = "Must be a positive number of minutes"
  return e
}
