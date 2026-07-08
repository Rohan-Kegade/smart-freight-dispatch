import { getComplianceThresholdsSync } from "@/services/settingsService"
import type { ComplianceStatus, Vehicle, VehicleStatus, VehicleType } from "@/types/vehicle"

const TODAY = new Date("2026-07-06")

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

export function vehicleCompliance(v: Vehicle): ComplianceStatus {
  const days = [v.rcExpiry, v.insExpiry, v.fitnessExpiry, v.permitExpiry, v.pucExpiry]
    .map(daysUntil)
    .filter((d): d is number => d !== null)
  if (days.length === 0) return "valid"
  return complianceStatusForDays(Math.min(...days))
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

export const statusMeta: Record<VehicleStatus, StatusMeta> = {
  idle: { label: "Idle", color: "var(--status-green-fg)", bg: "var(--status-green-bg)", dot: "var(--status-green-dot)" },
  ontrip: { label: "On-Trip", color: "var(--status-blue-fg)", bg: "var(--status-blue-bg)", dot: "var(--status-blue-dot)" },
  maintenance: { label: "Maintenance", color: "var(--status-amber-fg)", bg: "var(--status-amber-bg)", dot: "var(--status-amber-dot)" },
  inactive: { label: "Inactive", color: "var(--status-grey-fg)", bg: "var(--status-grey-bg)", dot: "var(--status-grey-dot)" },
}

export const typeLabels: Record<VehicleType, string> = {
  mini: "Mini Truck",
  flatbed: "Flatbed",
  reefer: "Refrigerated",
  container: "Container",
  van: "Van",
}

export interface CargoColor {
  bg: string
  color: string
}

export function cargoColor(tag: string): CargoColor {
  switch (tag) {
    case "Hazmat":
      return { bg: "var(--status-red-bg)", color: "var(--status-red-fg)" }
    case "Perishable":
      return { bg: "var(--status-cyan-bg)", color: "var(--status-cyan-fg)" }
    case "Oversized/ODC":
      return { bg: "var(--status-violet-bg)", color: "var(--status-violet-fg)" }
    case "Fragile":
      return { bg: "var(--status-amber-bg)", color: "var(--status-amber-fg)" }
    case "Livestock":
      return { bg: "var(--status-green-bg)", color: "var(--status-green-fg)" }
    case "Liquid/Tanker":
      return { bg: "var(--status-blue-bg)", color: "var(--status-blue-fg)" }
    default:
      return { bg: "var(--status-grey-bg)", color: "var(--status-grey-fg)" }
  }
}
