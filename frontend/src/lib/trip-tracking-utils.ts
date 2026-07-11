import { CornerUpLeft, Clock, Wrench, PhoneOff, TriangleAlert, Circle, type LucideIcon } from "lucide-react"
import type { ExceptionSeverity, ExceptionType, Milestone, Trip } from "@/types/trip-tracking"

export const MILESTONES: Milestone[] = ["pickup", "transit", "drop", "delivered"]

export const milestoneLabel: Record<Milestone, string> = {
  pickup: "At Pickup",
  transit: "In-Transit",
  drop: "At Drop",
  delivered: "Delivered",
}

export const milestoneShortLabel: Record<Milestone, string> = {
  pickup: "Pickup",
  transit: "Transit",
  drop: "Drop",
  delivered: "Delivered",
}

export interface MilestoneMeta {
  color: string
  bg: string
}

export const milestoneMeta: Record<Milestone, MilestoneMeta> = {
  pickup: { color: "var(--status-blue-fg)", bg: "var(--status-blue-bg)" },
  transit: { color: "var(--status-blue-deep-fg)", bg: "var(--status-blue-deep-bg)" },
  drop: { color: "var(--status-blue-fg)", bg: "var(--status-blue-bg)" },
  delivered: { color: "var(--status-green-fg)", bg: "var(--status-green-bg)" },
}

export type Translate = (key: string, options?: Record<string, unknown>) => string

export function ago(min: number, t: Translate): string {
  if (min < 1) return t("just now")
  if (min < 60) return t("{{min}} min ago", { min })
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? t("{{h}}h {{m}}m ago", { h, m }) : t("{{h}}h ago", { h })
}

export function isDelayed(trip: Pick<Trip, "deltaMin">): boolean {
  return trip.deltaMin > 10
}

export function etaDeltaText(trip: Pick<Trip, "deltaMin">, t: Translate): string {
  if (trip.deltaMin <= 0) return t("On time ✓")
  return t("+{{min}} min", { min: trip.deltaMin })
}

export function etaDeltaColor(trip: Pick<Trip, "deltaMin">): string {
  if (trip.deltaMin > 10) return "var(--status-red-fg)"
  if (trip.deltaMin > 0) return "var(--status-amber-fg)"
  return "var(--status-green-fg)"
}

export type UpdateFreshness = "fresh" | "stale" | "veryStale"

export function updateFreshness(updateMin: number): UpdateFreshness {
  if (updateMin >= 40) return "veryStale"
  if (updateMin >= 20) return "stale"
  return "fresh"
}

export function nextMilestone(current: Milestone): Milestone {
  const idx = MILESTONES.indexOf(current)
  return MILESTONES[Math.min(idx + 1, MILESTONES.length - 1)]
}

export function milestonesAfter(current: Milestone): Milestone[] {
  const idx = MILESTONES.indexOf(current)
  return MILESTONES.slice(idx + 1)
}

export interface SeverityMeta {
  color: string
  bg: string
  accent: string
  label: string
}

export const severityMeta: Record<ExceptionSeverity, SeverityMeta> = {
  warning: { color: "var(--status-amber-fg)", bg: "var(--status-amber-bg)", accent: "var(--status-amber-dot)", label: "Warning" },
  critical: { color: "var(--status-red-fg)", bg: "var(--status-red-bg)", accent: "var(--status-red-dot)", label: "Critical" },
}

export interface ExceptionTypeMeta {
  label: string
  icon: LucideIcon
}

export const exceptionTypeMeta: Record<ExceptionType, ExceptionTypeMeta> = {
  delay: { label: "Delay", icon: Clock },
  breakdown: { label: "Breakdown", icon: Wrench },
  unresponsive: { label: "Unresponsive", icon: PhoneOff },
  deviation: { label: "Route Deviation", icon: CornerUpLeft },
  complaint: { label: "Client Complaint", icon: TriangleAlert },
  other: { label: "Other", icon: Circle },
}
