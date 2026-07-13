import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react"
import { useTranslation } from "react-i18next"
import { useToast } from "@/hooks/useToast"
import { useViewportWidth } from "@/hooks/useViewportWidth"
import { errorMessage } from "@/services/apiClient"
import { getDrivers } from "@/services/driverService"
import { getVehicles } from "@/services/vehicleService"
import { getRoutes } from "@/services/scheduledRouteService"
import { getClients } from "@/services/clientService"
import { expandRecurrence, instanceToDriverBlock } from "@/lib/scheduled-route-utils"
import { HOUR_MS, PIXELS_PER_HOUR, clockLabel, dayLabel } from "@/lib/schedule-utils"
import { avatarColor, driverTags } from "@/lib/driver-utils"
import { TODAY_START_MS } from "@/lib/now"
import {
  maxDutyHours,
  NOW_MS,
  blockAbsEnd,
  blockAbsStart,
  buildDriverRowSegments,
  classOrder,
  computeDriverWindow,
  depotOrder,
  driverStatus,
  driverStatusMeta,
  dutyHoursToday,
} from "@/lib/driver-schedule-utils"
import type { Client } from "@/types/client"
import type { Driver } from "@/types/driver"
import type { Vehicle } from "@/types/vehicle"
import type { ScheduledRoute } from "@/types/scheduled-route"
import type {
  DriverBlock,
  DriverCurrentStatus,
  DriverGroupBy,
  DriverPopoverState,
  DriverRangeMode,
  LicenseClass,
  ScheduleDriver,
} from "@/types/driver-schedule"
import type { ZoomLevel } from "@/types/schedule"
import type { DayBand, HourTick, VLine } from "@/types/timeline"

const POPOVER_WIDTH = 320
const ALLOWED_CLASSES: readonly LicenseClass[] = ["LMV", "HMV", "Hazmat", "Refrigerated", "Oversized"]

function toDateInput(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10)
}

function mapDriverToScheduleDriver(d: Driver): ScheduleDriver {
  return {
    id: d.id,
    name: d.name,
    initials: d.initials,
    color: avatarColor(d.id).bg,
    depot: d.depot,
    classes: driverTags(d).filter((t): t is LicenseClass => (ALLOWED_CLASSES as readonly string[]).includes(t)),
    inactive: d.status === "inactive",
    blocks: [],
  }
}

export type DriverRenderSegment =
  | { kind: "inactive"; left: number; width: number }
  | { kind: "idle"; left: number; width: number; title: string; showPlus: boolean; onClick: (e: MouseEvent) => void }
  | {
      kind: "busy"
      left: number
      width: number
      blockKind: string
      label: string
      showLabel: boolean
      recurring: boolean
      delayed: boolean
      progressPct: number | null
      title: string
      onClick: (e: MouseEvent) => void
    }

export interface DriverRow {
  id: string
  name: string
  initials: string
  color: string
  status: DriverCurrentStatus
  inactive: boolean
  dutyHours: number
  dutyPct: number
  warnRow: boolean
  segments: DriverRenderSegment[]
}

export interface DriverGroup {
  key: string
  label: string
  count: number
  open: boolean
  toggle: () => void
  rows: DriverRow[]
}

export function useDriverSchedule() {
  const { t } = useTranslation("drivers")
  const { toast, showToast } = useToast()
  const vw = useViewportWidth()
  const isMobile = vw < 640
  const chartRef = useRef<HTMLDivElement | null>(null)

  const [chartW, setChartW] = useState(0)
  useEffect(() => {
    const el = chartRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width
      if (w) setChartW(w)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const [drivers, setDrivers] = useState<ScheduleDriver[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [scheduledRoutes, setScheduledRoutes] = useState<ScheduledRoute[]>([])
  const [routeClients, setRouteClients] = useState<Client[]>([])
  const [routeVehicles, setRouteVehicles] = useState<Vehicle[]>([])
  useEffect(() => {
    let alive = true
    Promise.all([getDrivers(), getRoutes(), getClients(), getVehicles()])
      .then(([ds, routes, clients, vehicles]) => {
        if (!alive) return
        setDrivers(ds.map(mapDriverToScheduleDriver))
        setScheduledRoutes(routes)
        setRouteClients(clients)
        setRouteVehicles(vehicles)
        setLoading(false)
      })
      .catch((err) => {
        if (!alive) return
        setError(errorMessage(err))
        setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  // Real ids all the way through now (driver/vehicle rosters and route assignments come
  // from the same backend), so the merge joins on driverId directly.
  const generatedBlocksByDriverId = useMemo(() => {
    const map = new Map<string, DriverBlock[]>()
    if (!scheduledRoutes.length) return map
    const vehicleById = new Map(routeVehicles.map((v) => [v.id, v]))
    const driverById = new Map(drivers.map((d) => [d.id, d]))
    const clientById = new Map(routeClients.map((c) => [c.id, c]))
    const fromDate = new Date(NOW_MS - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

    scheduledRoutes
      .filter((r) => r.status === "active")
      .forEach((route) => {
        const toDate = new Date(NOW_MS + route.generationHorizonDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
        const client = clientById.get(route.clientId)
        expandRecurrence(route, fromDate, toDate).forEach((instance) => {
          const driver = instance.assignedDriverId ? driverById.get(instance.assignedDriverId) : null
          if (!driver) return
          const vehicle = instance.assignedVehicleId ? vehicleById.get(instance.assignedVehicleId) : null
          const block = instanceToDriverBlock(instance, {
            client: client?.companyName ?? route.routeName,
            origin: route.origin.address,
            dest: route.destination.address,
            cargo: route.cargoDetails.cargoType,
            vehiclePlate: vehicle?.regNo ?? "",
            driverName: driver.name,
          })
          if (!block) return
          const list = map.get(driver.id)
          if (list) list.push(block)
          else map.set(driver.id, [block])
        })
      })
    return map
  }, [scheduledRoutes, routeClients, routeVehicles, drivers])

  const driversWithGenerated = useMemo<ScheduleDriver[]>(() => {
    if (generatedBlocksByDriverId.size === 0) return drivers
    return drivers.map((d) => {
      const extra = generatedBlocksByDriverId.get(d.id)
      return extra ? { ...d, blocks: [...d.blocks, ...extra] } : d
    })
  }, [drivers, generatedBlocksByDriverId])
  const [classFilter, setClassFilter] = useState<Partial<Record<LicenseClass, boolean>>>({})
  const [statusFilter, setStatusFilter] = useState<Partial<Record<DriverCurrentStatus, boolean>>>({})
  const [depot, setDepot] = useState("all")
  const [search, setSearch] = useState("")
  const [zoom, setZoomState] = useState<ZoomLevel>("hour")
  const [mode, setModeState] = useState<DriverRangeMode>("today")
  const [shiftMs, setShiftMs] = useState(0)
  const [customStart, setCustomStartState] = useState(() => toDateInput(TODAY_START_MS))
  const [customEnd, setCustomEndState] = useState(() => toDateInput(TODAY_START_MS + 2 * 24 * HOUR_MS))
  const [groupBy, setGroupByState] = useState<DriverGroupBy>("depot")
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [popover, setPopover] = useState<DriverPopoverState | null>(null)
  const [scrollTick, setScrollTick] = useState(0)

  const setMode = useCallback((next: DriverRangeMode) => {
    setModeState(next)
    setShiftMs(0)
    setScrollTick((t) => t + 1)
  }, [])
  const setZoom = useCallback((next: ZoomLevel) => {
    setZoomState(next)
    setScrollTick((t) => t + 1)
  }, [])
  const setGroupBy = useCallback((next: DriverGroupBy) => {
    setGroupByState(next)
    setCollapsed({})
  }, [])
  const setCustomStart = useCallback((value: string) => {
    setCustomStartState(value)
    setScrollTick((t) => t + 1)
  }, [])
  const setCustomEnd = useCallback((value: string) => {
    setCustomEndState(value)
    setScrollTick((t) => t + 1)
  }, [])

  const win = useMemo(() => computeDriverWindow({ mode, shiftMs, customStart, customEnd }), [mode, shiftMs, customStart, customEnd])

  const onToday = useCallback(() => {
    setModeState((m) => (m === "custom" ? "today" : m))
    setShiftMs(0)
    setScrollTick((t) => t + 1)
  }, [])
  const onPrev = useCallback(() => setShiftMs((s) => s - win.span * HOUR_MS), [win.span])
  const onNext = useCallback(() => setShiftMs((s) => s + win.span * HOUR_MS), [win.span])

  const toggleClass = useCallback((c: LicenseClass) => {
    setClassFilter((m) => {
      const next = { ...m }
      if (next[c]) delete next[c]
      else next[c] = true
      return next
    })
  }, [])
  const toggleStatus = useCallback((s: DriverCurrentStatus) => {
    setStatusFilter((m) => {
      const next = { ...m }
      if (next[s]) delete next[s]
      else next[s] = true
      return next
    })
  }, [])
  const toggleGroupCollapse = useCallback((key: string) => {
    setCollapsed((m) => {
      const next = { ...m }
      if (next[key]) delete next[key]
      else next[key] = true
      return next
    })
  }, [])

  // ---- geometry ----
  const leftW = isMobile ? 168 : 232
  const pph = PIXELS_PER_HOUR[zoom]

  // Extend the rendered window (never shrink it) so the timeline's real hour/day grid
  // fills the available chart width instead of leaving blank space when there isn't
  // enough scheduled span to reach the edge of a wide screen.
  const minSpanForWidth = chartW > 0 ? Math.max(0, (chartW - leftW) / pph) : 0
  const renderSpan = Math.max(win.span, minSpanForWidth)
  const renderWin = useMemo(
    () => ({ startMs: win.startMs, span: renderSpan, endMs: win.startMs + renderSpan * HOUR_MS }),
    [win.startMs, renderSpan]
  )

  const timelineW = renderWin.span * pph
  const totalW = leftW + timelineW
  const axisH = 46
  const rowH = 48
  const gridEvery = zoom === "week" ? 6 : 1
  const gridPx = pph * gridEvery

  const windowLabel = `${dayLabel(renderWin.startMs)} → ${dayLabel(renderWin.endMs - 1)}`
  const nowClock = clockLabel(NOW_MS)

  const hourTicks = useMemo<HourTick[]>(() => {
    const labelEvery = zoom === "hour" ? (pph >= 46 ? 1 : 2) : zoom === "day" ? 3 : 6
    const ticks: HourTick[] = []
    for (let h = 0; h <= renderWin.span; h += labelEvery) {
      ticks.push({ label: clockLabel(renderWin.startMs + h * HOUR_MS), left: h * pph })
    }
    return ticks
  }, [renderWin.startMs, renderWin.span, zoom, pph])

  const { dayBands, vlines } = useMemo(() => {
    const bands: DayBand[] = []
    const lines: VLine[] = []
    const firstMid = new Date(renderWin.startMs)
    firstMid.setHours(0, 0, 0, 0)
    for (let dd = firstMid.getTime(); dd < renderWin.endMs; dd += 24 * HOUR_MS) {
      const segStart = Math.max(0, (dd - renderWin.startMs) / HOUR_MS)
      const segEnd = Math.min(renderWin.span, (dd + 24 * HOUR_MS - renderWin.startMs) / HOUR_MS)
      if (segEnd <= segStart) continue
      const x = segStart * pph
      bands.push({ label: dayLabel(Math.max(dd, renderWin.startMs)), left: x, width: (segEnd - segStart) * pph, hasBorder: dd > renderWin.startMs })
      if (dd > renderWin.startMs) lines.push({ left: leftW + x })
    }
    return { dayBands: bands, vlines: lines }
  }, [renderWin.startMs, renderWin.endMs, renderWin.span, pph, leftW])

  const nowXraw = ((NOW_MS - renderWin.startMs) / HOUR_MS) * pph
  const nowVisible = NOW_MS >= renderWin.startMs && NOW_MS <= renderWin.endMs

  useEffect(() => {
    const el = chartRef.current
    if (el) el.scrollLeft = Math.max(0, nowXraw - 60)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollTick])

  // ---- popover ----
  const openBlockPopover = useCallback((driver: ScheduleDriver, block: DriverBlock, e: MouseEvent) => {
    e.stopPropagation()
    const height = 320
    const x = Math.max(12, Math.min(e.clientX + 8, window.innerWidth - POPOVER_WIDTH - 12))
    const y = Math.max(12, Math.min(e.clientY + 8, window.innerHeight - height - 12))
    setPopover({ kind: "block", driver, block, x, y })
  }, [])
  const openSlotPopover = useCallback((driver: ScheduleDriver, gapStartMs: number, gapEndMs: number, e: MouseEvent) => {
    e.stopPropagation()
    const height = 220
    const x = Math.max(12, Math.min(e.clientX + 8, window.innerWidth - POPOVER_WIDTH - 12))
    const y = Math.max(12, Math.min(e.clientY + 8, window.innerHeight - height - 12))
    setPopover({ kind: "slot", driver, gapStartMs, gapEndMs, x, y })
  }, [])
  const closePopover = useCallback(() => setPopover(null), [])

  // ---- filtering + groups ----
  const classKeys = Object.keys(classFilter) as LicenseClass[]
  const statusKeys = Object.keys(statusFilter) as DriverCurrentStatus[]
  const shown = useMemo(() => {
    return driversWithGenerated.filter((d) => {
      if (classKeys.length && !d.classes.some((c) => classFilter[c])) return false
      if (statusKeys.length && !statusFilter[driverStatus(d)]) return false
      if (depot !== "all" && d.depot !== depot) return false
      if (search) {
        const q = search.toLowerCase()
        if (!d.name.toLowerCase().includes(q) && !d.id.toLowerCase().includes(q)) return false
      }
      return true
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [driversWithGenerated, classFilter, statusFilter, depot, search])

  const groupOrderList = groupBy === "depot" ? depotOrder : classOrder
  const groups = useMemo<DriverGroup[]>(() => {
    return groupOrderList
      .map((key) => {
        const list = shown.filter((d) => (groupBy === "depot" ? d.depot === key : d.classes[0] === key))
        if (!list.length) return null
        const open = !collapsed[key]
        const rows: DriverRow[] = open
          ? list.map((d) => {
              const status = driverStatus(d)
              const dutyHours = dutyHoursToday(d)
              const dutyPct = Math.min(100, (dutyHours / maxDutyHours()) * 100)
              const warnRow = !d.inactive && status !== "onleave" && dutyHours / maxDutyHours() >= 0.8
              const geoms = buildDriverRowSegments(d, renderWin, pph, timelineW)
              const segments: DriverRenderSegment[] = geoms.map((g) => {
                if (g.kind === "inactive") return { kind: "inactive", left: g.left, width: g.width }
                if (g.kind === "idle") {
                  return {
                    kind: "idle",
                    left: g.left,
                    width: g.width,
                    title: t("Idle · {{start}}–{{end}} — click to create request", {
                      start: clockLabel(g.gapStartMs),
                      end: clockLabel(g.gapEndMs),
                    }),
                    showPlus: g.width > 34,
                    onClick: (e: MouseEvent) => openSlotPopover(d, g.gapStartMs, g.gapEndMs, e),
                  }
                }
                const b = g.block
                const progressPct =
                  b.kind === "onduty" ? Math.max(0, Math.min(1, (NOW_MS - blockAbsStart(b)) / (blockAbsEnd(b) - blockAbsStart(b)))) * 100 : null
                const label = b.kind === "leave" ? t("On Leave") : b.kind === "rest" ? t("Rest Period") : (b.client ?? "")
                const title =
                  b.kind === "leave"
                    ? t("On Leave")
                    : b.kind === "rest"
                      ? t("Rest Period — mandatory cooldown")
                      : `${b.client} · ${b.origin} → ${b.dest}  ·  ${clockLabel(blockAbsStart(b))}–${clockLabel(blockAbsEnd(b))}`
                return {
                  kind: "busy",
                  left: g.left,
                  width: g.width,
                  blockKind: b.kind,
                  label,
                  showLabel: g.width > 46,
                  recurring: !!b.recurring,
                  delayed: !!b.delayed,
                  progressPct,
                  title,
                  onClick: (e: MouseEvent) => openBlockPopover(d, b, e),
                }
              })
              return {
                id: d.id,
                name: d.name,
                initials: d.initials,
                color: d.color,
                status,
                inactive: !!d.inactive,
                dutyHours,
                dutyPct,
                warnRow,
                segments,
              }
            })
          : []
        return { key, label: key, count: list.length, open, toggle: () => toggleGroupCollapse(key), rows }
      })
      .filter((g): g is DriverGroup => g !== null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, collapsed, renderWin, pph, timelineW, groupBy, openBlockPopover, openSlotPopover, toggleGroupCollapse, t])

  const shownCount = shown.length

  // ---- summary ----
  const summary = useMemo(() => {
    let idleNow = 0
    let onDutyNow = 0
    let scheduledUpcoming = 0
    let onLeave = 0
    let nearLimit = 0
    shown.forEach((d) => {
      const st = driverStatus(d)
      if (st === "idle") idleNow++
      if (st === "onduty") onDutyNow++
      if (st === "scheduled") scheduledUpcoming++
      if (st === "onleave") onLeave++
      const dh = dutyHoursToday(d)
      if (!d.inactive && st !== "onleave" && dh / maxDutyHours() >= 0.8) nearLimit++
    })
    return { driversShown: shownCount, idleNow, onDutyNow, scheduledUpcoming, onLeave, nearLimit }
  }, [shown, shownCount])

  // ---- popover detail resolution ----
  const popoverDetail = useMemo(() => {
    if (!popover) return null
    if (popover.kind === "block") {
      const b = popover.block
      const d = popover.driver
      const isLeave = b.kind === "leave"
      const isRest = b.kind === "rest"
      const isCompleted = b.kind === "completed"
      const statusLabel = isLeave
        ? t("On-Leave")
        : isRest
          ? t("Rest Period")
          : isCompleted
            ? t("Completed")
            : b.delayed
              ? t("Delayed")
              : b.kind === "onduty"
                ? t("On-Duty")
                : t("Scheduled")
      const meta = isLeave ? driverStatusMeta.onleave : b.kind === "onduty" ? driverStatusMeta.onduty : driverStatusMeta.scheduled
      const dutyHours = dutyHoursToday(d)
      return {
        kind: "block" as const,
        x: popover.x,
        y: popover.y,
        driverName: d.name,
        isLeave,
        isRest,
        isCompleted,
        statusLabel,
        statusColor: b.delayed ? "var(--status-red-fg)" : meta.c,
        statusBg: b.delayed ? "var(--status-red-bg)" : meta.bg,
        reqId: b.reqId,
        client: b.client,
        origin: b.origin,
        dest: b.dest,
        recurring: !!b.recurring,
        periodLabel: isLeave ? `${dayLabel(blockAbsStart(b))} → ${dayLabel(blockAbsEnd(b) - 1)}` : undefined,
        windowLabel: `${clockLabel(blockAbsStart(b))}–${clockLabel(blockAbsEnd(b))}`,
        fields:
          !isLeave && !isRest
            ? [
                { label: t("Vehicle"), value: b.vehicle || "—" },
                { label: t("Cargo"), value: b.cargo || "—" },
                { label: t("Scheduled"), value: `${clockLabel(blockAbsStart(b))}–${clockLabel(blockAbsEnd(b))}` },
              ]
            : [],
        dutyHours,
        dutyPct: Math.min(100, (dutyHours / maxDutyHours()) * 100),
        canAct: !isLeave && !isRest,
        onReassign: () => {
          setPopover(null)
          showToast(t("↦ Finding replacement vehicle for {{reqId}}…", { reqId: b.reqId }))
        },
        onViewTrip: () => {
          setPopover(null)
          showToast(t("▸ Opening {{reqId}} detail…", { reqId: b.reqId }))
        },
      }
    }
    const d = popover.driver
    return {
      kind: "slot" as const,
      x: popover.x,
      y: popover.y,
      driverName: d.name,
      slotLabel: `${clockLabel(popover.gapStartMs)}–${clockLabel(popover.gapEndMs)} · ${dayLabel(popover.gapStartMs)}`,
      onCreate: () => {
        setPopover(null)
        showToast(
          t("＋ New request pre-filled — {{name}} · {{start}}–{{end}}", {
            name: d.name,
            start: clockLabel(popover.gapStartMs),
            end: clockLabel(popover.gapEndMs),
          })
        )
      },
    }
  }, [popover, showToast, t])

  const onExport = useCallback(() => showToast(t("⬇ Exporting driver schedule (PDF)…")), [showToast, t])
  const onNewRequest = useCallback(() => showToast(t("＋ Opening New Request form…")), [showToast, t])

  return {
    toast,
    showToast,
    loading,
    error,
    isMobile,
    chartRef,

    mode,
    setMode,
    zoom,
    setZoom,
    onToday,
    onPrev,
    onNext,
    customStart,
    setCustomStart,
    customEnd,
    setCustomEnd,
    hasCustomRange: mode === "custom",

    classFilter,
    toggleClass,
    statusFilter,
    toggleStatus,
    depot,
    setDepot,
    search,
    setSearch,
    groupBy,
    setGroupBy,

    windowLabel,
    nowClock,
    leftW,
    timelineW,
    totalW,
    axisH,
    rowH,
    gridPx,
    hourTicks,
    dayBands,
    vlines,
    nowVisible,
    nowLeft: leftW + nowXraw,

    groups,
    shownCount,
    summary,

    popover: popoverDetail,
    closePopover,

    onExport,
    onNewRequest,
  }
}

export type UseDriverSchedule = ReturnType<typeof useDriverSchedule>
