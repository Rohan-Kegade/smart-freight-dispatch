import { HOUR_MS } from "@/lib/schedule-utils"
import { getComplianceThresholdsSync } from "@/services/settingsService"
import type { TimeWindow } from "@/types/schedule"
import type {
  DriverBlock,
  DriverBlockKind,
  DriverCurrentStatus,
  DriverRangeMode,
  LicenseClass,
  ScheduleDriver,
} from "@/types/driver-schedule"

export const NOW_MS = new Date("2026-07-08T14:30:00").getTime()

/** Single source of truth: Settings → Compliance & Thresholds. */
export function maxDutyHours(): number {
  return getComplianceThresholdsSync().maxDutyHoursPerDay
}

export const classOrder: LicenseClass[] = ["LMV", "HMV", "Hazmat", "Refrigerated", "Oversized"]
export const depotOrder = ["Pune Depot", "Mumbai Hub", "Nashik Yard", "Thane Depot"]

export function blockAbsStart(b: DriverBlock): number {
  return NOW_MS + b.s * HOUR_MS
}

export function blockAbsEnd(b: DriverBlock): number {
  return NOW_MS + b.e * HOUR_MS
}

function startOfDayMs(ms: number): number {
  const d = new Date(ms)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

function startOfWeekMs(ms: number): number {
  const d = new Date(startOfDayMs(ms))
  const dow = (d.getDay() + 6) % 7
  return d.getTime() - dow * 24 * HOUR_MS
}

export interface DriverWindowOptions {
  mode: DriverRangeMode
  shiftMs: number
  customStart: string
  customEnd: string
}

export function computeDriverWindow({ mode, shiftMs, customStart, customEnd }: DriverWindowOptions): TimeWindow {
  if (mode === "today") {
    const startMs = NOW_MS - 16 * HOUR_MS + shiftMs
    return { startMs, span: 48, endMs: startMs + 48 * HOUR_MS }
  }
  if (mode === "week") {
    const startMs = startOfWeekMs(NOW_MS) + shiftMs
    return { startMs, span: 168, endMs: startMs + 168 * HOUR_MS }
  }
  const s = new Date(`${customStart}T00:00:00`).getTime()
  let e = new Date(`${customEnd}T00:00:00`).getTime() + 24 * HOUR_MS
  if (!(e > s)) e = s + 24 * HOUR_MS
  return { startMs: s, span: (e - s) / HOUR_MS, endMs: e }
}

export function driverStatus(d: ScheduleDriver, nowMs: number = NOW_MS): DriverCurrentStatus {
  if (d.inactive) return "inactive"
  for (const b of d.blocks) {
    if (b.kind === "leave" && blockAbsStart(b) <= nowMs && nowMs < blockAbsEnd(b)) return "onleave"
  }
  for (const b of d.blocks) {
    if (b.kind === "onduty" && blockAbsStart(b) <= nowMs && nowMs < blockAbsEnd(b)) return "onduty"
  }
  for (const b of d.blocks) {
    if (b.kind === "scheduled" && blockAbsStart(b) > nowMs && blockAbsStart(b) < nowMs + 24 * HOUR_MS) return "scheduled"
  }
  return "idle"
}

export function dutyHoursToday(d: ScheduleDriver, nowMs: number = NOW_MS): number {
  const dayStart = startOfDayMs(nowMs)
  const dayEnd = dayStart + 24 * HOUR_MS
  let total = 0
  for (const b of d.blocks) {
    if (b.kind !== "scheduled" && b.kind !== "onduty" && b.kind !== "completed") continue
    const s = Math.max(blockAbsStart(b), dayStart)
    const e = Math.min(blockAbsEnd(b), dayEnd)
    if (e > s) total += (e - s) / HOUR_MS
  }
  return total
}

export interface DriverStatusMeta {
  label: string
  c: string
  bg: string
  dot: string
}

export const driverStatusMeta: Record<DriverCurrentStatus, DriverStatusMeta> = {
  idle: { label: "Idle", c: "var(--status-green-fg)", bg: "var(--status-green-bg)", dot: "var(--status-green-dot)" },
  scheduled: { label: "Scheduled", c: "var(--status-blue-fg)", bg: "var(--status-blue-bg)", dot: "var(--status-blue-dot)" },
  onduty: { label: "On-Duty", c: "var(--status-blue-deep-fg)", bg: "var(--status-blue-deep-bg)", dot: "var(--status-blue-deep-dot)" },
  onleave: { label: "On-Leave", c: "var(--status-grey-fg)", bg: "var(--status-grey-bg)", dot: "var(--status-grey-dot)" },
  inactive: { label: "Inactive", c: "var(--status-grey-light-fg)", bg: "var(--status-grey-light-bg)", dot: "var(--status-grey-light-dot)" },
}

export interface DriverBlockColor {
  bg: string
  fg: string
}

export const driverBlockColors: Record<DriverBlockKind, DriverBlockColor> = {
  scheduled: { bg: "var(--gantt-block-scheduled-bg)", fg: "#fff" },
  onduty: { bg: "var(--gantt-block-onduty-bg)", fg: "var(--gantt-block-onduty-fg)" },
  completed: { bg: "var(--gantt-block-completed-bg)", fg: "var(--gantt-block-completed-fg)" },
  leave: { bg: "var(--gantt-block-leave-bg)", fg: "var(--gantt-block-leave-fg)" },
  rest: { bg: "repeating-linear-gradient(45deg,var(--gantt-block-rest-a),var(--gantt-block-rest-a) 7px,var(--gantt-block-rest-b) 7px,var(--gantt-block-rest-b) 14px)", fg: "var(--gantt-block-rest-fg)" },
}

export type DriverSegmentGeom =
  | { kind: "inactive"; left: number; width: number }
  | { kind: "idle"; left: number; width: number; gapStartMs: number; gapEndMs: number }
  | { kind: "busy"; left: number; width: number; block: DriverBlock }

export function buildDriverRowSegments(d: ScheduleDriver, win: TimeWindow, pph: number, timelineW: number): DriverSegmentGeom[] {
  if (d.inactive) {
    return [{ kind: "inactive", left: 0, width: timelineW }]
  }

  const busy = d.blocks
    .map((b) => ({ b, bs: Math.max(win.startMs, blockAbsStart(b)), be: Math.min(win.endMs, blockAbsEnd(b)) }))
    .filter((it) => it.be > it.bs)
    .sort((a, z) => a.bs - z.bs)

  const segments: DriverSegmentGeom[] = []

  let cursor = win.startMs
  const gaps: [number, number][] = []
  for (const it of busy) {
    if (it.bs > cursor) gaps.push([cursor, it.bs])
    cursor = Math.max(cursor, it.be)
  }
  if (cursor < win.endMs) gaps.push([cursor, win.endMs])
  for (const [gs, ge] of gaps) {
    if ((ge - gs) / HOUR_MS < 0.4) continue
    const left = ((gs - win.startMs) / HOUR_MS) * pph
    const width = ((ge - gs) / HOUR_MS) * pph
    segments.push({ kind: "idle", left, width, gapStartMs: gs, gapEndMs: ge })
  }

  for (const it of busy) {
    const left = ((it.bs - win.startMs) / HOUR_MS) * pph
    const width = ((it.be - it.bs) / HOUR_MS) * pph
    segments.push({ kind: "busy", left, width, block: it.b })
  }

  return segments
}
