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

export const statusMeta: Record<VehicleStatus, StatusMeta> = {
  idle: { label: "Idle", color: "#15803d", bg: "#e7f6ec", dot: "#16a34a" },
  ontrip: { label: "On-Trip", color: "#1d4ed8", bg: "#e6effd", dot: "#2563eb" },
  maintenance: { label: "Maintenance", color: "#b45309", bg: "#fbf1e0", dot: "#d97706" },
  inactive: { label: "Inactive", color: "#475467", bg: "#eef1f4", dot: "#94a3b8" },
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
      return { bg: "#fbe9e9", color: "#a52018" }
    case "Perishable":
      return { bg: "#e6f6fb", color: "#0e7490" }
    case "Oversized/ODC":
      return { bg: "#f0eafc", color: "#6d28d9" }
    case "Fragile":
      return { bg: "#fdf4e3", color: "#8a5a08" }
    case "Livestock":
      return { bg: "#eaf6ec", color: "#15803d" }
    case "Liquid/Tanker":
      return { bg: "#e8eefc", color: "#1d4ed8" }
    default:
      return { bg: "#eef1f4", color: "#475467" }
  }
}
