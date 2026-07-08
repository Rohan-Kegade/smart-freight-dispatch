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
  if (days === null) return { text: "—", color: "var(--status-grey-light-dot)", fontWeight: 500 }

  let color = "var(--status-grey-fg)"
  let fontWeight = 500
  let suffix = ""
  if (days < 0) {
    color = "var(--status-red-fg)"
    fontWeight = 700
    suffix = " · expired"
  } else if (days < 15) {
    color = "var(--status-red-fg)"
    fontWeight = 700
  } else if (days < 30) {
    color = "var(--status-amber-fg)"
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
  expired: { label: "Expired", bg: "var(--status-red-bg)", color: "var(--status-red-fg)" },
  soon: { label: "Expiring Soon", bg: "var(--status-amber-bg)", color: "var(--status-amber-fg)" },
  valid: { label: "Valid", bg: "var(--status-green-bg)", color: "var(--status-green-fg)" },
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
  idle: { label: "Idle", color: "var(--status-green-fg)", bg: "var(--status-green-bg)", dot: "var(--status-green-dot)" },
  onduty: { label: "On-Duty", color: "var(--status-blue-fg)", bg: "var(--status-blue-bg)", dot: "var(--status-blue-dot)" },
  onleave: { label: "On-Leave", color: "var(--status-grey-fg)", bg: "var(--status-grey-bg)", dot: "var(--status-grey-dot)" },
  inactive: { label: "Inactive", color: "var(--status-red-fg)", bg: "var(--status-red-bg)", dot: "var(--status-red-dot)" },
}

export interface ClassColor {
  bg: string
  color: string
}

export function classColor(tag: string): ClassColor {
  switch (tag) {
    case "Hazmat":
      return { bg: "var(--status-red-bg)", color: "var(--status-red-fg)" }
    case "Refrigerated":
      return { bg: "var(--status-cyan-bg)", color: "var(--status-cyan-fg)" }
    case "Oversized":
      return { bg: "var(--status-violet-bg)", color: "var(--status-violet-fg)" }
    case "Defensive":
      return { bg: "var(--status-amber-bg)", color: "var(--status-amber-fg)" }
    case "HMV":
      return { bg: "var(--status-blue-bg)", color: "var(--status-blue-fg)" }
    case "LMV":
      return { bg: "var(--status-grey-bg)", color: "var(--status-grey-fg)" }
    default:
      return { bg: "var(--status-grey-bg)", color: "var(--status-grey-fg)" }
  }
}

const AVATAR_PALETTE: ClassColor[] = [
  { bg: "var(--status-blue-bg)", color: "var(--status-blue-fg)" },
  { bg: "var(--status-green-bg)", color: "var(--status-green-fg)" },
  { bg: "var(--status-violet-bg)", color: "var(--status-violet-fg)" },
  { bg: "var(--status-amber-bg)", color: "var(--status-amber-fg)" },
  { bg: "var(--status-cyan-bg)", color: "var(--status-cyan-fg)" },
  { bg: "var(--status-red-bg)", color: "var(--status-red-fg)" },
  { bg: "#eef4e6", color: "#4d7c0f" },
  { bg: "#eae7fb", color: "#4f46e5" },
]

export function avatarColor(id: string): ClassColor {
  const n = parseInt(id.replace(/\D/g, ""), 10) || 0
  return AVATAR_PALETTE[n % AVATAR_PALETTE.length]
}

export function dutyColor(val: number, max: number): string {
  const pct = val / max
  if (pct >= 0.98) return "var(--status-red-dot)"
  if (pct >= 0.85) return "var(--status-amber-dot)"
  return "var(--status-blue-dot)"
}

export function dutyTextColor(val: number, max: number): string {
  const c = dutyColor(val, max)
  return c === "var(--status-blue-dot)" ? "var(--status-grey-fg)" : c
}
