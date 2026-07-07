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

export interface SummaryCardData {
  title: string
  icon: LucideIcon
  value: number
  valueLabel: string
  segments: SummarySegment[]
  stats: StatBlockData[]
}

export interface AlertItem {
  severity: Severity
  text: string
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
}

export type KpiTone = "good" | "bad" | "neutral"

export interface KpiItem {
  value: string
  delta: string
  deltaTone: KpiTone
  label: string
  color: string
  bg: string
}
