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
  pickup: { color: "#1d4ed8", bg: "#e6effd" },
  transit: { color: "#1e3a8a", bg: "#e0e9fb" },
  drop: { color: "#1d4ed8", bg: "#e6effd" },
  delivered: { color: "#15803d", bg: "#e7f6ec" },
}

export function ago(min: number): string {
  if (min < 1) return "just now"
  if (min < 60) return `${min} min ago`
  const h = Math.floor(min / 60)
  const m = min % 60
  return `${h}h ${m ? `${m}m ` : ""}ago`
}

export function isDelayed(trip: Pick<Trip, "deltaMin">): boolean {
  return trip.deltaMin > 10
}

export function etaDeltaText(trip: Pick<Trip, "deltaMin">): string {
  if (trip.deltaMin <= 0) return "On time ✓"
  return `+${trip.deltaMin} min`
}

export function etaDeltaColor(trip: Pick<Trip, "deltaMin">): string {
  if (trip.deltaMin > 10) return "#c0261c"
  if (trip.deltaMin > 0) return "#b45309"
  return "#15803d"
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
  warning: { color: "#b45309", bg: "#fbf1e0", accent: "#d97706", label: "Warning" },
  critical: { color: "#c0261c", bg: "#fbe9e9", accent: "#dc2626", label: "Critical" },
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
