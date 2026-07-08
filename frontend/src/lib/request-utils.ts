import type { CargoCategory, InProgFilter, RequestDateFilter, RequestPriority, RequestStatus, RequestTypeFilter, TransportRequest } from "@/types/request"

export interface StatusMeta {
  label: string
  color: string
  bg: string
  dot: string
}

export const requestStatusMeta: Record<RequestStatus, StatusMeta> = {
  draft: { label: "Draft", color: "var(--status-grey-fg)", bg: "var(--status-grey-bg)", dot: "var(--status-grey-dot)" },
  pending: { label: "Pending Match", color: "var(--status-amber-fg)", bg: "var(--status-amber-bg)", dot: "var(--status-amber-dot)" },
  scheduled: { label: "Scheduled", color: "var(--status-blue-fg)", bg: "var(--status-blue-bg)", dot: "var(--status-blue-dot)" },
  inprogress: { label: "In Progress", color: "var(--status-blue-deep-fg)", bg: "var(--status-blue-deep-bg)", dot: "var(--status-blue-deep-dot)" },
  completed: { label: "Completed", color: "var(--status-green-fg)", bg: "var(--status-green-bg)", dot: "var(--status-green-dot)" },
  cancelled: { label: "Cancelled", color: "var(--status-grey-light-fg)", bg: "var(--status-grey-light-bg)", dot: "var(--status-grey-light-dot)" },
}

export const requestPriorityMeta: Record<RequestPriority, StatusMeta> = {
  standard: { label: "Standard", color: "var(--status-grey-fg)", bg: "var(--status-grey-bg)", dot: "var(--status-grey-dot)" },
  urgent: { label: "Urgent", color: "var(--status-amber-fg)", bg: "var(--status-amber-bg)", dot: "var(--status-amber-dot)" },
  critical: { label: "Critical", color: "var(--status-red-fg)", bg: "var(--status-red-bg)", dot: "var(--status-red-dot)" },
}

export function statusLabelFor(r: Pick<TransportRequest, "status" | "delayed">): string {
  if (r.status !== "inprogress") return requestStatusMeta[r.status].label
  return r.delayed ? "In Progress · Delayed" : "In Progress · On-time"
}

export function statusDotFor(r: Pick<TransportRequest, "status" | "delayed">): string {
  if (r.status === "inprogress" && r.delayed) return "var(--status-red-dot)"
  return requestStatusMeta[r.status].dot
}

interface CategoryColor {
  bg: string
  color: string
}

const cargoCategoryColors: Record<CargoCategory, CategoryColor> = {
  Hazmat: { bg: "var(--status-red-bg)", color: "var(--status-red-fg)" },
  Perishable: { bg: "var(--status-cyan-bg)", color: "var(--status-cyan-fg)" },
  ODC: { bg: "var(--status-violet-bg)", color: "var(--status-violet-fg)" },
  Fragile: { bg: "var(--status-amber-bg)", color: "var(--status-amber-fg)" },
  Liquid: { bg: "var(--status-blue-bg)", color: "var(--status-blue-fg)" },
  "Standard Dry": { bg: "var(--status-grey-bg)", color: "var(--status-grey-fg)" },
}

export function cargoCategoryColor(category: CargoCategory): CategoryColor {
  return cargoCategoryColors[category] ?? { bg: "var(--status-grey-bg)", color: "var(--status-grey-fg)" }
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
