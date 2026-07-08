import { getComplianceThresholdsSync } from "@/services/settingsService"
import type { ComplianceStatus, Driver, DriverStatus } from "@/types/driver"

const TODAY = new Date("2026-07-06")

/** Single source of truth: Settings → Compliance & Thresholds. */
export function dutyDayLimit(): number {
  return getComplianceThresholdsSync().maxDutyHoursPerDay
}

export function dutyWeekLimit(): number {
  return getComplianceThresholdsSync().maxDutyHoursPerWeek
}

export function daysUntil(iso: string): number | null {
  if (!iso) return null
  return Math.round((new Date(iso).getTime() - TODAY.getTime()) / 86400000)
}

export function formatDate(iso: string): string {
  if (!iso) return "—"
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
}

export interface DateCellMeta {
  text: string
  color: string
  fontWeight: number
}

export function dateCellMeta(iso: string): DateCellMeta {
  const days = daysUntil(iso)
  if (days === null) return { text: "—", color: "#c3cad4", fontWeight: 500 }

  let color = "#475467"
  let fontWeight = 500
  let suffix = ""
  if (days < 0) {
    color = "#c0261c"
    fontWeight = 700
    suffix = " · expired"
  } else if (days < 15) {
    color = "#c0261c"
    fontWeight = 700
  } else if (days < 30) {
    color = "#b45309"
    fontWeight = 700
  }
  return { text: formatDate(iso) + suffix, color, fontWeight }
}

export function complianceStatusForDays(days: number): ComplianceStatus {
  if (days < 0) return "expired"
  if (days < getComplianceThresholdsSync().documentExpiryWarningDays) return "soon"
  return "valid"
}

function certExpiries(d: Pick<Driver, "licenseExpiry" | "hazmatExpiry" | "refrigeratedExpiry" | "oversizedExpiry" | "defensiveExpiry">) {
  return [d.licenseExpiry, d.hazmatExpiry, d.refrigeratedExpiry, d.oversizedExpiry, d.defensiveExpiry]
}

export function driverCompliance(
  d: Pick<Driver, "licenseExpiry" | "hazmatExpiry" | "refrigeratedExpiry" | "oversizedExpiry" | "defensiveExpiry">
): ComplianceStatus {
  const days = certExpiries(d)
    .map(daysUntil)
    .filter((x): x is number => x !== null)
  if (days.length === 0) return "valid"
  return complianceStatusForDays(Math.min(...days))
}

export function driverTags(d: Pick<Driver, "classes" | "hazmatExpiry" | "refrigeratedExpiry" | "oversizedExpiry" | "defensiveExpiry">): string[] {
  const tags: string[] = [...d.classes]
  if (d.hazmatExpiry) tags.push("Hazmat")
  if (d.refrigeratedExpiry) tags.push("Refrigerated")
  if (d.oversizedExpiry) tags.push("Oversized")
  if (d.defensiveExpiry) tags.push("Defensive")
  return tags.filter((t, i) => tags.indexOf(t) === i)
}

export interface CompliancePillMeta {
  label: string
  bg: string
  color: string
}

const compliancePillMeta: Record<ComplianceStatus, CompliancePillMeta> = {
  expired: { label: "Expired", bg: "#fbe9e9", color: "#c0261c" },
  soon: { label: "Expiring Soon", bg: "#fbf1e0", color: "#b45309" },
  valid: { label: "Valid", bg: "#e7f6ec", color: "#15803d" },
}

export function compliancePillForStatus(status: ComplianceStatus): CompliancePillMeta {
  return compliancePillMeta[status]
}

export function compliancePillForDate(iso: string): CompliancePillMeta | null {
  const days = daysUntil(iso)
  if (days === null) return null
  return compliancePillMeta[complianceStatusForDays(days)]
}

export interface StatusMeta {
  label: string
  color: string
  bg: string
  dot: string
}

export const driverStatusMeta: Record<DriverStatus, StatusMeta> = {
  idle: { label: "Idle", color: "#15803d", bg: "#e7f6ec", dot: "#16a34a" },
  onduty: { label: "On-Duty", color: "#1d4ed8", bg: "#e6effd", dot: "#2563eb" },
  onleave: { label: "On-Leave", color: "#475467", bg: "#eef1f4", dot: "#94a3b8" },
  inactive: { label: "Inactive", color: "#b42318", bg: "#fbe9e9", dot: "#dc2626" },
}

export interface ClassColor {
  bg: string
  color: string
}

export function classColor(tag: string): ClassColor {
  switch (tag) {
    case "Hazmat":
      return { bg: "#fbe9e9", color: "#a52018" }
    case "Refrigerated":
      return { bg: "#e6f6fb", color: "#0e7490" }
    case "Oversized":
      return { bg: "#f0eafc", color: "#6d28d9" }
    case "Defensive":
      return { bg: "#fdf4e3", color: "#8a5a08" }
    case "HMV":
      return { bg: "#e6effd", color: "#1d4ed8" }
    case "LMV":
      return { bg: "#eef1f4", color: "#475467" }
    default:
      return { bg: "#eef1f4", color: "#475467" }
  }
}

const AVATAR_PALETTE: ClassColor[] = [
  { bg: "#e6effd", color: "#1d4ed8" },
  { bg: "#e7f6ec", color: "#15803d" },
  { bg: "#f0eafc", color: "#6d28d9" },
  { bg: "#fdf4e3", color: "#8a5a08" },
  { bg: "#e6f6fb", color: "#0e7490" },
  { bg: "#fbe9e9", color: "#a52018" },
  { bg: "#eef4e6", color: "#4d7c0f" },
  { bg: "#eae7fb", color: "#4f46e5" },
]

export function avatarColor(id: string): ClassColor {
  const n = parseInt(id.replace(/\D/g, ""), 10) || 0
  return AVATAR_PALETTE[n % AVATAR_PALETTE.length]
}

export function dutyColor(val: number, max: number): string {
  const pct = val / max
  if (pct >= 0.98) return "#dc2626"
  if (pct >= 0.85) return "#d97706"
  return "#2563eb"
}

export function dutyTextColor(val: number, max: number): string {
  const c = dutyColor(val, max)
  return c === "#2563eb" ? "#475467" : c
}
