import type { LucideIcon } from "lucide-react"

export type Severity = "red" | "amber"

export interface StatBlockData {
  count: number
  label: string
  color: string
}

export interface SummarySegment {
  pct: number
  color: string
  label: string
}

export type SummaryAccent = "blue" | "violet" | "amber"

export type HighlightTone = "good" | "warning" | "critical" | "neutral"

export interface SummaryHighlight {
  label: string
  value: string
  tone: HighlightTone
}

export interface SummaryCardData {
  title: string
  icon: LucideIcon
  accent: SummaryAccent
  value: number
  valueLabel: string
  segments: SummarySegment[]
  stats: StatBlockData[]
  highlights?: SummaryHighlight[]
}

export type GanttSegmentType = "idle" | "assigned" | "transit" | "maint"

export interface GanttSegment {
  type: GanttSegmentType
  start: number
  end: number
}

export interface GanttRow {
  plate: string
  vehicleType: string
  segments: GanttSegment[]
}

export type FeedItemType = "unmatched" | "delay" | "doc" | "clock"

export interface FeedItem {
  severity: Severity
  type: FeedItemType
  title: string
  sub: string
  time: string
  action: string
  tripId?: string
  requestId?: string
  vehicleId?: string
  driverId?: string
}

export interface NotificationItem extends FeedItem {
  id: string
}

export type KpiTone = "good" | "bad" | "neutral"

export interface KpiItem {
  icon: LucideIcon
  value: string
  delta: string
  deltaTone: KpiTone
  label: string
  color: string
  bg: string
  trend: number[]
  to: string
}
