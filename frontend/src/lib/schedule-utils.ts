import type { CurrentStatus, RangeMode, ScheduleBlock, ScheduleVehicle, TimeWindow, ZoomLevel } from "@/types/schedule"
import type { VehicleType } from "@/types/vehicle"
import type { TimelineStatusMeta } from "@/types/common"
import { HOUR_MS, NOW_MS, TODAY_START_MS } from "@/lib/now"

export { HOUR_MS, NOW_MS }
// Render-window anchor for vehicle blocks — kept as its own constant (rather than reusing
// NOW_MS directly) so the render window has a little lookback from "now", same relative
// offset the original mock anchor had (~3h before today's midnight, i.e. yesterday 9pm).
export const REF_START_MS = TODAY_START_MS - 3 * HOUR_MS

export function pad(n: number): string {
  return String(n).padStart(2, "0")
}

export function clockLabel(ms: number): string {
  const d = new Date(ms)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function dayLabel(ms: number): string {
  return new Date(ms).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })
}

export function blockAbsStart(b: ScheduleBlock): number {
  return REF_START_MS + b.s * HOUR_MS
}

export function blockAbsEnd(b: ScheduleBlock): number {
  return REF_START_MS + b.e * HOUR_MS
}

export function currentStatus(v: ScheduleVehicle, nowMs: number = NOW_MS): CurrentStatus {
  if (v.inactive) return "inactive"
  for (const b of v.blocks) {
    if (blockAbsStart(b) <= nowMs && nowMs < blockAbsEnd(b)) return b.kind === "maint" ? "maintenance" : "intransit"
  }
  const future = v.blocks.filter((b) => b.kind === "scheduled" && blockAbsStart(b) > nowMs).map(blockAbsStart)
  if (future.length) {
    const soonest = Math.min(...future)
    if ((soonest - nowMs) / HOUR_MS <= 4) return "scheduled"
  }
  return "idle"
}

export interface WindowOptions {
  mode: RangeMode
  shiftMs: number
  customStart: string
  customEnd: string
}

export function computeWindow({ mode, shiftMs, customStart, customEnd }: WindowOptions): TimeWindow {
  const bases: Record<Exclude<RangeMode, "custom">, { startMs: number; span: number }> = {
    today: { startMs: TODAY_START_MS, span: 24 },
    "2day": { startMs: REF_START_MS, span: 48 },
    week: { startMs: TODAY_START_MS - 24 * HOUR_MS, span: 168 },
  }
  let base: { startMs: number; span: number }
  if (mode === "custom") {
    const s = new Date(`${customStart}T00:00:00`).getTime()
    let e = new Date(`${customEnd}T00:00:00`).getTime() + 24 * HOUR_MS
    if (!(e > s)) e = s + 24 * HOUR_MS
    base = { startMs: s, span: (e - s) / HOUR_MS }
  } else {
    base = bases[mode]
  }
  const startMs = base.startMs + shiftMs
  return { startMs, span: base.span, endMs: startMs + base.span * HOUR_MS }
}

export const PIXELS_PER_HOUR: Record<ZoomLevel, number> = { hour: 54, day: 26, week: 11 }

export const typeMeta: Record<VehicleType, string> = {
  flatbed: "Flatbed",
  reefer: "Refrigerated",
  container: "Container Trailer",
  mini: "Mini Truck",
  van: "Van",
}

export const groupOrder: VehicleType[] = ["flatbed", "reefer", "container", "mini", "van"]

export const scheduleStatusMeta: Record<CurrentStatus, TimelineStatusMeta> = {
  idle: { label: "Idle", c: "var(--status-green-fg)", bg: "var(--status-green-bg)", dot: "var(--status-green-dot)" },
  scheduled: { label: "Scheduled", c: "var(--status-blue-fg)", bg: "var(--status-blue-bg)", dot: "var(--status-blue-dot)" },
  intransit: { label: "In-Transit", c: "var(--status-blue-deep-fg)", bg: "var(--status-blue-deep-bg)", dot: "var(--status-blue-deep-dot)" },
  maintenance: { label: "Maintenance", c: "var(--status-amber-fg)", bg: "var(--status-amber-bg)", dot: "var(--status-amber-dot)" },
  inactive: { label: "Inactive", c: "var(--status-grey-fg)", bg: "var(--status-grey-bg)", dot: "var(--status-grey-dot)" },
}

export interface BlockColor {
  bg: string
  fg: string
  sub: string
}

export const blockColors: Record<ScheduleBlock["kind"], BlockColor> = {
  scheduled: { bg: "var(--gantt-block-scheduled-bg)", fg: "#fff", sub: "rgba(255,255,255,.85)" },
  transit: { bg: "var(--gantt-block-onduty-bg)", fg: "var(--gantt-block-onduty-fg)", sub: "rgba(234,240,253,.8)" },
  completed: { bg: "var(--gantt-block-completed-bg)", fg: "var(--gantt-block-completed-fg)", sub: "#8994a5" },
  maint: { bg: "repeating-linear-gradient(45deg,var(--gantt-block-rest-a),var(--gantt-block-rest-a) 7px,var(--gantt-block-rest-b) 7px,var(--gantt-block-rest-b) 14px)", fg: "var(--gantt-block-rest-fg)", sub: "#a5761a" },
}

export type SegmentGeom =
  | { kind: "inactive"; left: number; width: number }
  | { kind: "idle"; left: number; width: number; gapStartMs: number; gapEndMs: number }
  | { kind: "busy"; left: number; width: number; block: ScheduleBlock }

export function buildRowSegments(v: ScheduleVehicle, win: TimeWindow, pph: number, timelineW: number): SegmentGeom[] {
  if (v.inactive) {
    return [{ kind: "inactive", left: 0, width: timelineW }]
  }

  const busy = v.blocks
    .map((b) => ({ b, bs: Math.max(win.startMs, blockAbsStart(b)), be: Math.min(win.endMs, blockAbsEnd(b)) }))
    .filter((it) => it.be > it.bs)
    .sort((a, z) => a.bs - z.bs)

  const segments: SegmentGeom[] = []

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
