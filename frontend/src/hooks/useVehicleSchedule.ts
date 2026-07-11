import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react"
import { useTranslation } from "react-i18next"
import { useToast } from "@/hooks/useToast"
import { useViewportWidth } from "@/hooks/useViewportWidth"
import { errorMessage } from "@/services/apiClient"
import { getVehicles } from "@/services/vehicleService"
import { getDrivers } from "@/services/driverService"
import { getRoutes } from "@/services/scheduledRouteService"
import { getClients } from "@/services/clientService"
import { expandRecurrence, instanceToScheduleBlock } from "@/lib/scheduled-route-utils"
import { TODAY_START_MS } from "@/lib/now"
import {
  HOUR_MS,
  NOW_MS,
  PIXELS_PER_HOUR,
  blockAbsEnd,
  blockAbsStart,
  buildRowSegments,
  clockLabel,
  computeWindow,
  currentStatus,
  dayLabel,
  groupOrder,
  scheduleStatusMeta,
  typeMeta,
} from "@/lib/schedule-utils"
import type { Client } from "@/types/client"
import type { Driver } from "@/types/driver"
import type { Vehicle } from "@/types/vehicle"
import type { ScheduledRoute } from "@/types/scheduled-route"
import type { CurrentStatus, PopoverState, RangeMode, ScheduleBlock, ScheduleVehicle, ZoomLevel } from "@/types/schedule"
import type { VehicleType } from "@/types/vehicle"
import type { DayBand, HourTick, VLine } from "@/types/timeline"

const POPOVER_WIDTH = 320

function toDateInput(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10)
}

function mapVehicleToScheduleVehicle(v: Vehicle): ScheduleVehicle {
  return {
    plate: v.regNo,
    type: v.type,
    depot: v.location,
    inactive: v.status === "inactive",
    blocks: [],
  }
}

export interface ScheduleRow {
  plate: string
  sub: string
  status: CurrentStatus
  inactive: boolean
  segments: RenderSegment[]
}

export type RenderSegment =
  | { kind: "inactive"; left: number; width: number }
  | {
      kind: "idle"
      left: number
      width: number
      title: string
      showPlus: boolean
      onClick: (e: MouseEvent) => void
    }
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

export interface ScheduleGroup {
  type: VehicleType
  label: string
  count: number
  open: boolean
  toggle: () => void
  rows: ScheduleRow[]
}

export function useVehicleSchedule() {
  const { t } = useTranslation("fleet")
  const { t: tc } = useTranslation("common")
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

  const [vehicles, setVehicles] = useState<ScheduleVehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [scheduledRoutes, setScheduledRoutes] = useState<ScheduledRoute[]>([])
  const [routeClients, setRouteClients] = useState<Client[]>([])
  const [routeDrivers, setRouteDrivers] = useState<Driver[]>([])
  // Raw fetched vehicles (with real `id`) kept alongside the mapped roster — ScheduleVehicle
  // itself has no `id` field (only `plate`), so route-instance resolution needs this separately.
  const [rawVehicles, setRawVehicles] = useState<Vehicle[]>([])
  useEffect(() => {
    let alive = true
    Promise.all([getVehicles(), getRoutes(), getClients(), getDrivers()])
      .then(([vs, routes, clients, drivers]) => {
        if (!alive) return
        setVehicles(vs.map(mapVehicleToScheduleVehicle))
        setRawVehicles(vs)
        setScheduledRoutes(routes)
        setRouteClients(clients)
        setRouteDrivers(drivers)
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

  // regNo is a real, @unique key from the backend on both sides now (roster + route
  // assignment), so it's a legitimate join key rather than a mock-data coincidence.
  const generatedBlocksByPlate = useMemo(() => {
    const map = new Map<string, ScheduleBlock[]>()
    if (!scheduledRoutes.length) return map
    const vehicleById = new Map(rawVehicles.map((v) => [v.id, v]))
    const driverById = new Map(routeDrivers.map((d) => [d.id, d]))
    const clientById = new Map(routeClients.map((c) => [c.id, c]))
    const fromDate = new Date(NOW_MS - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

    scheduledRoutes
      .filter((r) => r.status === "active")
      .forEach((route) => {
        const toDate = new Date(NOW_MS + route.generationHorizonDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
        const client = clientById.get(route.clientId)
        expandRecurrence(route, fromDate, toDate).forEach((instance) => {
          const vehicle = instance.assignedVehicleId ? vehicleById.get(instance.assignedVehicleId) : null
          if (!vehicle) return
          const driver = instance.assignedDriverId ? driverById.get(instance.assignedDriverId) : null
          const block = instanceToScheduleBlock(instance, {
            client: client?.companyName ?? route.routeName,
            origin: route.origin.address,
            dest: route.destination.address,
            cargo: route.cargoDetails.cargoType,
            vehiclePlate: vehicle.regNo,
            driverName: driver?.name ?? "",
          })
          if (!block) return
          const list = map.get(vehicle.regNo)
          if (list) list.push(block)
          else map.set(vehicle.regNo, [block])
        })
      })
    return map
  }, [scheduledRoutes, routeClients, routeDrivers, rawVehicles])

  const vehiclesWithGenerated = useMemo<ScheduleVehicle[]>(() => {
    if (generatedBlocksByPlate.size === 0) return vehicles
    return vehicles.map((v) => {
      const extra = generatedBlocksByPlate.get(v.plate)
      return extra ? { ...v, blocks: [...v.blocks, ...extra] } : v
    })
  }, [vehicles, generatedBlocksByPlate])
  const [fTypes, setFTypes] = useState<Partial<Record<VehicleType, boolean>>>({})
  const [fStatuses, setFStatuses] = useState<Partial<Record<CurrentStatus, boolean>>>({})
  const [depot, setDepot] = useState("all")
  const [search, setSearch] = useState("")
  const [zoom, setZoomState] = useState<ZoomLevel>("hour")
  const [mode, setModeState] = useState<RangeMode>("2day")
  const [shiftMs, setShiftMs] = useState(0)
  const [customStart, setCustomStartState] = useState(() => toDateInput(TODAY_START_MS - 1 * 24 * HOUR_MS))
  const [customEnd, setCustomEndState] = useState(() => toDateInput(TODAY_START_MS + 1 * 24 * HOUR_MS))
  const [collapsed, setCollapsed] = useState<Partial<Record<VehicleType, boolean>>>({})
  const [popover, setPopover] = useState<PopoverState | null>(null)
  const [scrollTick, setScrollTick] = useState(0)

  const setMode = useCallback((next: RangeMode) => {
    setModeState(next)
    setShiftMs(0)
    setScrollTick((n) => n + 1)
  }, [])
  const setZoom = useCallback((next: ZoomLevel) => {
    setZoomState(next)
    setScrollTick((n) => n + 1)
  }, [])
  const setCustomStart = useCallback((value: string) => {
    setCustomStartState(value)
    setScrollTick((n) => n + 1)
  }, [])
  const setCustomEnd = useCallback((value: string) => {
    setCustomEndState(value)
    setScrollTick((n) => n + 1)
  }, [])

  const win = useMemo(() => computeWindow({ mode, shiftMs, customStart, customEnd }), [mode, shiftMs, customStart, customEnd])

  const onToday = useCallback(() => {
    setModeState((m) => (m === "custom" ? "2day" : m))
    setShiftMs(0)
    setScrollTick((n) => n + 1)
  }, [])
  const onPrev = useCallback(() => setShiftMs((s) => s - win.span * HOUR_MS), [win.span])
  const onNext = useCallback(() => setShiftMs((s) => s + win.span * HOUR_MS), [win.span])

  const toggleType = useCallback((type: VehicleType) => {
    setFTypes((m) => {
      const next = { ...m }
      if (next[type]) delete next[type]
      else next[type] = true
      return next
    })
  }, [])
  const toggleStatus = useCallback((status: CurrentStatus) => {
    setFStatuses((m) => {
      const next = { ...m }
      if (next[status]) delete next[status]
      else next[status] = true
      return next
    })
  }, [])
  const toggleGroupCollapse = useCallback((type: VehicleType) => {
    setCollapsed((m) => {
      const next = { ...m }
      if (next[type]) delete next[type]
      else next[type] = true
      return next
    })
  }, [])

  // ---- geometry ----
  const leftW = isMobile ? 148 : 214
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
  const openBlockPopover = useCallback((vehicle: ScheduleVehicle, block: ScheduleBlock, e: MouseEvent) => {
    e.stopPropagation()
    const height = 340
    const x = Math.max(12, Math.min(e.clientX + 8, window.innerWidth - POPOVER_WIDTH - 12))
    const y = Math.max(12, Math.min(e.clientY + 8, window.innerHeight - height - 12))
    setPopover({ kind: "block", vehicle, block, x, y })
  }, [])
  const openCreatePopover = useCallback((vehicle: ScheduleVehicle, gapStartMs: number, gapEndMs: number, e: MouseEvent) => {
    e.stopPropagation()
    const height = 240
    const x = Math.max(12, Math.min(e.clientX + 8, window.innerWidth - POPOVER_WIDTH - 12))
    const y = Math.max(12, Math.min(e.clientY + 8, window.innerHeight - height - 12))
    setPopover({ kind: "create", vehicle, gapStartMs, gapEndMs, x, y })
  }, [])
  const closePopover = useCallback(() => setPopover(null), [])

  // ---- filtering + groups ----
  const typeKeys = Object.keys(fTypes) as VehicleType[]
  const statusKeys = Object.keys(fStatuses) as CurrentStatus[]
  const shown = useMemo(() => {
    return vehiclesWithGenerated.filter((v) => {
      if (typeKeys.length && !fTypes[v.type]) return false
      if (statusKeys.length && !fStatuses[currentStatus(v)]) return false
      if (depot !== "all" && v.depot !== depot) return false
      if (search && !v.plate.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehiclesWithGenerated, fTypes, fStatuses, depot, search])

  const groups = useMemo<ScheduleGroup[]>(() => {
    return groupOrder
      .map((type) => {
        const list = shown.filter((v) => v.type === type)
        if (!list.length) return null
        const open = !collapsed[type]
        const rows: ScheduleRow[] = open
          ? list.map((v) => {
              const status = currentStatus(v)
              const cur = v.blocks.find((b) => blockAbsStart(b) <= NOW_MS && NOW_MS < blockAbsEnd(b))
              let sub: string
              if (v.inactive) sub = t("Inactive")
              else if (cur && cur.kind === "maint") sub = t("In maintenance")
              else if (cur) sub = cur.client
              else {
                const nx = v.blocks.filter((b) => blockAbsStart(b) > NOW_MS).sort((a, z) => blockAbsStart(a) - blockAbsStart(z))[0]
                sub = nx ? t("Next: {{client}} {{time}}", { client: nx.client, time: clockLabel(blockAbsStart(nx)) }) : t("Idle")
              }
              const geoms = buildRowSegments(v, renderWin, pph, timelineW)
              const segments: RenderSegment[] = geoms.map((g) => {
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
                    onClick: (e: MouseEvent) => openCreatePopover(v, g.gapStartMs, g.gapEndMs, e),
                  }
                }
                const b = g.block
                const progressPct =
                  b.kind === "transit" ? Math.max(0, Math.min(1, (NOW_MS - blockAbsStart(b)) / (blockAbsEnd(b) - blockAbsStart(b)))) * 100 : null
                const label = b.kind === "maint" ? t("Maintenance") : b.kind === "completed" ? t("{{client}} ✓", { client: b.client }) : b.client
                const title =
                  (b.kind === "maint" ? t("Maintenance") : `${b.client} · ${b.origin} → ${b.dest}`) +
                  `  ·  ${clockLabel(blockAbsStart(b))}–${clockLabel(blockAbsEnd(b))}`
                return {
                  kind: "busy",
                  left: g.left,
                  width: g.width,
                  blockKind: b.kind,
                  label,
                  showLabel: g.width > 58,
                  recurring: b.recurring,
                  delayed: b.delayed,
                  progressPct,
                  title,
                  onClick: (e: MouseEvent) => openBlockPopover(v, b, e),
                }
              })
              return { plate: v.plate, sub, status, inactive: !!v.inactive, segments }
            })
          : []
        return {
          type,
          label: t(typeMeta[type]),
          count: list.length,
          open,
          toggle: () => toggleGroupCollapse(type),
          rows,
        }
      })
      .filter((g): g is ScheduleGroup => g !== null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, collapsed, renderWin, pph, timelineW, openBlockPopover, openCreatePopover, toggleGroupCollapse, t])

  const shownCount = shown.length

  // ---- summary ----
  const summary = useMemo(() => {
    let idleNow = 0
    let transitNow = 0
    let upcoming = 0
    let busyHrs = 0
    shown.forEach((v) => {
      const cs = currentStatus(v)
      if (cs === "idle") idleNow++
      if (cs === "intransit") transitNow++
      v.blocks.forEach((b) => {
        if (b.kind === "scheduled" && blockAbsStart(b) > NOW_MS && blockAbsStart(b) < win.endMs) upcoming++
        if (b.kind !== "maint") {
          const bs = Math.max(win.startMs, blockAbsStart(b))
          const be = Math.min(win.endMs, blockAbsEnd(b))
          if (be > bs) busyHrs += (be - bs) / HOUR_MS
        }
      })
    })
    const activeShown = shown.filter((v) => !v.inactive).length
    const utilization = activeShown > 0 ? Math.round((busyHrs / (activeShown * win.span)) * 100) : 0
    return { vehiclesShown: shownCount, idleNow, transitNow, upcoming, utilization }
  }, [shown, win, shownCount])

  // ---- popover detail resolution ----
  const popoverDetail = useMemo(() => {
    if (!popover) return null
    if (popover.kind === "block") {
      const b = popover.block
      const v = popover.vehicle
      const now = NOW_MS
      const aS = blockAbsStart(b)
      const aE = blockAbsEnd(b)
      const sk: CurrentStatus =
        b.kind === "maint" ? "maintenance" : b.kind === "completed" ? "idle" : aS <= now && now < aE ? "intransit" : "scheduled"
      const label = b.kind === "completed" ? t("Completed") : t(scheduleStatusMeta[sk].label)
      const meta = b.kind === "completed" ? { c: "var(--text-body)", bg: "var(--status-grey-bg)", dot: "var(--status-grey-dot)" } : scheduleStatusMeta[sk]
      const reqNum = 2000 + (v.plate.charCodeAt(3) % 90) + Math.round(b.s)
      return {
        kind: "block" as const,
        x: popover.x,
        y: popover.y,
        reqId: b.kind === "maint" ? `MNT-${reqNum}` : `REQ-${reqNum}`,
        client: b.kind === "maint" ? t("Scheduled Maintenance") : b.client,
        origin: b.kind === "maint" ? t("Workshop") : b.origin,
        dest: b.kind === "maint" ? t("Depot bay") : b.dest,
        recurring: b.recurring,
        statusLabel: b.delayed ? t("Delayed") : label,
        statusColor: b.delayed ? "var(--status-red-fg)" : meta.c,
        statusBg: b.delayed ? "var(--status-red-bg)" : meta.bg,
        statusDot: b.delayed ? "var(--status-red-dot)" : meta.dot,
        fields: [
          { label: t("Vehicle"), value: v.plate },
          { label: t("Driver"), value: b.driver || "—" },
          { label: t("Cargo"), value: b.cargo || "—" },
          { label: t("Window"), value: `${clockLabel(aS)}–${clockLabel(aE)}` },
          { label: tc("date"), value: new Date(aS).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) },
          { label: t("Depot"), value: v.depot },
        ],
        onReassign: () => {
          setPopover(null)
          showToast(t("↦ Reassign — {{plate}} · drag support coming soon", { plate: v.plate }))
        },
        onViewTrip: () => {
          setPopover(null)
          showToast(t("▸ Opening trip {{tripId}}", { tripId: `${b.kind === "maint" ? "MNT" : "REQ"}-${reqNum}` }))
        },
      }
    }
    const v = popover.vehicle
    return {
      kind: "create" as const,
      x: popover.x,
      y: popover.y,
      plate: v.plate,
      slotLabel: `${clockLabel(popover.gapStartMs)}–${clockLabel(popover.gapEndMs)} · ${dayLabel(popover.gapStartMs)}`,
      onCreate: () => {
        setPopover(null)
        showToast(t("＋ New request pre-filled — {{plate}} @ {{time}}", { plate: v.plate, time: clockLabel(popover.gapStartMs) }))
      },
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [popover, showToast, t, tc])

  const onExport = useCallback(() => showToast(t("⬇ Exporting schedule (PDF)…")), [showToast, t])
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

    fTypes,
    toggleType,
    fStatuses,
    toggleStatus,
    depot,
    setDepot,
    search,
    setSearch,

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

export type UseVehicleSchedule = ReturnType<typeof useVehicleSchedule>
