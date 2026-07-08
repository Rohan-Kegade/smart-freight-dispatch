import type { CargoCategory, InProgFilter, RequestDateFilter, RequestPriority, RequestStatus, RequestTypeFilter, TransportRequest } from "@/types/request"

export interface StatusMeta {
  label: string
  color: string
  bg: string
  dot: string
}

export const requestStatusMeta: Record<RequestStatus, StatusMeta> = {
  draft: { label: "Draft", color: "#475467", bg: "#eef1f4", dot: "#94a3b8" },
  pending: { label: "Pending Match", color: "#b45309", bg: "#fbf1e0", dot: "#d97706" },
  scheduled: { label: "Scheduled", color: "#1d4ed8", bg: "#e6effd", dot: "#2563eb" },
  inprogress: { label: "In Progress", color: "#1e3a8a", bg: "#e0e9fb", dot: "#1e3a8a" },
  completed: { label: "Completed", color: "#15803d", bg: "#e7f6ec", dot: "#16a34a" },
  cancelled: { label: "Cancelled", color: "#98a2b3", bg: "#f1f3f6", dot: "#c3cad4" },
}

export const requestPriorityMeta: Record<RequestPriority, StatusMeta> = {
  standard: { label: "Standard", color: "#475467", bg: "#eef1f4", dot: "#94a3b8" },
  urgent: { label: "Urgent", color: "#b45309", bg: "#fbf1e0", dot: "#d97706" },
  critical: { label: "Critical", color: "#c0261c", bg: "#fbe9e9", dot: "#dc2626" },
}

export function statusLabelFor(r: Pick<TransportRequest, "status" | "delayed">): string {
  if (r.status !== "inprogress") return requestStatusMeta[r.status].label
  return r.delayed ? "In Progress · Delayed" : "In Progress · On-time"
}

export function statusDotFor(r: Pick<TransportRequest, "status" | "delayed">): string {
  if (r.status === "inprogress" && r.delayed) return "#dc2626"
  return requestStatusMeta[r.status].dot
}

interface CategoryColor {
  bg: string
  color: string
}

const cargoCategoryColors: Record<CargoCategory, CategoryColor> = {
  Hazmat: { bg: "#fbe9e9", color: "#a52018" },
  Perishable: { bg: "#e6f6fb", color: "#0e7490" },
  ODC: { bg: "#f0eafc", color: "#6d28d9" },
  Fragile: { bg: "#fdf4e3", color: "#b45309" },
  Liquid: { bg: "#e8eefc", color: "#1d4ed8" },
  "Standard Dry": { bg: "#eef1f4", color: "#667085" },
}

export function cargoCategoryColor(category: CargoCategory): CategoryColor {
  return cargoCategoryColors[category] ?? { bg: "#eef1f4", color: "#667085" }
}

export function ageText(min: number): string {
  if (min <= 0) return ""
  if (min < 60) return `Pending ${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return `Pending ${h}h ${m ? `${m}m` : "00m"}`
}

export type AgeSeverity = "none" | "warn" | "critical"

export function ageSeverity(min: number): AgeSeverity {
  if (min >= 120) return "critical"
  if (min >= 60) return "warn"
  return "none"
}

export interface RequestFilters {
  tab: RequestStatus | "all"
  inProg: InProgFilter
  fPriority: RequestPriority | ""
  fCategory: CargoCategory | ""
  fDate: RequestDateFilter
  fType: RequestTypeFilter
  search: string
}

export function matchesRequestFilters(r: TransportRequest, f: RequestFilters): boolean {
  if (f.tab !== "all" && r.status !== f.tab) return false
  if (f.tab === "inprogress" && f.inProg !== "all") {
    if (f.inProg === "delayed" && !r.delayed) return false
    if (f.inProg === "ontime" && r.delayed) return false
  }
  if (f.fPriority && r.priority !== f.fPriority) return false
  if (f.fCategory && r.category !== f.fCategory) return false
  if (f.fType === "adhoc" && r.recurring) return false
  if (f.fType === "recurring" && !r.recurring) return false
  if (f.fDate) {
    const p = r.pickup.toLowerCase()
    if (f.fDate === "today" && !p.startsWith("today")) return false
    if (f.fDate === "tomorrow" && !p.startsWith("tomorrow")) return false
    if (f.fDate === "week" && p.startsWith("yesterday")) return false
  }
  if (f.search) {
    const q = f.search.toLowerCase()
    const routeFull = `${r.origin} → ${r.dest}`.toLowerCase()
    if (!(r.id.toLowerCase().includes(q) || r.client.toLowerCase().includes(q) || routeFull.includes(q))) return false
  }
  return true
}

export function needsManualReview(r: TransportRequest, index: number): boolean {
  return r.category === "ODC" || r.category === "Hazmat" || (r.priority === "critical" && index % 2 === 1)
}
