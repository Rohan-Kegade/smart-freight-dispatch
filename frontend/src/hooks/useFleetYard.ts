import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { useToast } from "@/hooks/useToast"
import { errorMessage } from "@/services/apiClient"
import { getVehicles, setVehicleStatus } from "@/services/vehicleService"
import { getDrivers } from "@/services/driverService"
import { getTrips } from "@/services/tripService"
import { HOME_GRID, MAINT_GRID, PARK_GRID, REST_GRID, ROAD_POINTS, RoadPath, gridSlots, type Point } from "@/lib/fleetYardLayout"
import type { YardDrag, YardDriver, YardPopover, YardVehicle, YardZone } from "@/types/fleet-yard"
import type { VehicleStatus, VehicleType } from "@/types/vehicle"

const TICK_MS = 70
/** Vehicles this far into their trip stall periodically, so the "delayed" ones visibly lag rather than just wearing a badge. */
const STALL_PHASE_DIVISOR = 7

function zoneForStatus(status: VehicleStatus): YardZone {
  if (status === "ontrip") return "road"
  if (status === "maintenance") return "maintenance"
  return "parked"
}

/** Deterministic 10-90 spread from the vehicle id, so road markers don't all start at the same spot but also don't jump around on refetch. */
function seededProgress(id: string): number {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  return 10 + (hash % 81)
}

export const roadPath = new RoadPath(ROAD_POINTS)

export function useFleetYard() {
  const { t } = useTranslation("fleetYard")
  const { toast, showToast } = useToast()

  const [vehicles, setVehicles] = useState<YardVehicle[]>([])
  const [drivers, setDrivers] = useState<YardDriver[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [typeFilter, setTypeFilter] = useState<Record<VehicleType, boolean>>({ mini: true, flatbed: true, reefer: true, container: true, van: true })
  const [statusFilter, setStatusFilter] = useState<Record<VehicleStatus, boolean>>({ idle: true, ontrip: true, maintenance: true, inactive: true })

  const [drag, setDrag] = useState<YardDrag | null>(null)
  const [held, setHeld] = useState<{ id: string; x: number; y: number } | null>(null)
  const [popover, setPopover] = useState<YardPopover | null>(null)
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const svgRef = useRef<SVGSVGElement | null>(null)
  const tickRef = useRef(0)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [rawVehicles, apiDrivers, apiTrips] = await Promise.all([getVehicles(), getDrivers(), getTrips()])
      // Inactive vehicles are out of service — the yard is for dispatching what's actually on the fleet.
      const apiVehicles = rawVehicles.filter((v) => v.status !== "inactive")

      const activeTripByVehicle = new Map<string, (typeof apiTrips)[number]>()
      for (const trip of apiTrips) {
        if (trip.milestone === "delivered") continue
        if (!activeTripByVehicle.has(trip.vehicle)) activeTripByVehicle.set(trip.vehicle, trip)
      }

      const parkSlots = gridSlots(apiVehicles.filter((v) => v.status === "idle").length, PARK_GRID).slots
      const maintSlots = gridSlots(apiVehicles.filter((v) => v.status === "maintenance").length, MAINT_GRID).slots

      let parkIdx = 0
      let maintIdx = 0
      const nextVehicles: YardVehicle[] = apiVehicles.map((v) => {
        const zone = zoneForStatus(v.status)
        const trip = activeTripByVehicle.get(v.regNo)
        const slot = zone === "maintenance" ? maintSlots[maintIdx++] : zone === "parked" ? parkSlots[parkIdx++] : null
        return {
          id: v.id,
          regNo: v.regNo,
          type: v.type,
          status: v.status,
          zone,
          driverName: v.driver,
          route: trip ? `${trip.origin} → ${trip.dest}` : null,
          eta: trip ? (trip.deltaMin > 0 ? `+${trip.deltaMin}m late` : `ETA ${trip.curEta}`) : null,
          delayed: !!trip && trip.deltaMin > 0,
          // No real "% of route travelled" field exists on Vehicle/Trip — this only seeds where the
          // marker starts along the stylized road so a reload doesn't jitter it; motion itself is cosmetic.
          progress: zone === "road" ? seededProgress(v.id) : 0,
          speed: trip && trip.deltaMin > 0 ? 0.06 : 0.16 + Math.random() * 0.08,
          bx: slot?.x ?? null,
          by: slot?.y ?? null,
        }
      })

      // Inactive drivers (e.g. terminated/suspended) have no place in the yard at all — not on
      // the road, not resting, not home — so they're dropped before any bay math runs.
      const yardDrivers = apiDrivers.filter((d) => d.status !== "inactive")

      // idle → rest room bay; on-leave → home bay; everyone else off the road (e.g. onduty with
      // no active trip) defaults to the rest room too, since there's nowhere else sensible to put them.
      const restCount = yardDrivers.filter((d) => {
        if (d.status === "onleave") return false
        const linkedVehicle = nextVehicles.find((v) => v.driverName === d.name)
        return !(d.status === "onduty" && linkedVehicle?.zone === "road")
      }).length
      const homeCount = yardDrivers.filter((d) => d.status === "onleave").length
      const restSlots = gridSlots(restCount, REST_GRID).slots
      const homeSlots = gridSlots(homeCount, HOME_GRID).slots
      let restIdx = 0
      let homeIdx = 0
      const nextDrivers: YardDriver[] = yardDrivers.map((d) => {
        const linkedVehicle = nextVehicles.find((v) => v.driverName === d.name)
        const onRoad = d.status === "onduty" && linkedVehicle?.zone === "road"
        const pos = onRoad ? roadPath.at(linkedVehicle!.progress / 100) : d.status === "onleave" ? homeSlots[homeIdx++] : restSlots[restIdx++]
        return {
          id: d.id,
          name: d.name,
          status: d.status,
          vehicleId: linkedVehicle?.id ?? null,
          x: pos.x,
          y: pos.y,
        }
      })

      setVehicles(nextVehicles)
      setDrivers(nextDrivers)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  // Animate vehicles along the road.
  useEffect(() => {
    const timer = setInterval(() => {
      tickRef.current += 1
      const localTick = tickRef.current
      setVehicles((vs) =>
        vs.map((v) => {
          if (v.zone !== "road") return v
          if (drag && drag.kind === "vehicle" && drag.id === v.id) return v
          if (held && held.id === v.id) return v
          let step = v.speed
          if (v.delayed && Math.sin(localTick / STALL_PHASE_DIVISOR) > 0.5) step = 0
          let progress = v.progress + step
          if (progress >= 100) progress = 4
          return { ...v, progress }
        })
      )
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [drag, held])

  // Keep road-following drivers glued to their vehicle's latest position — reruns whenever
  // the animation effect above moves a vehicle, since vehicles is its dependency here.
  useEffect(() => {
    setDrivers((ds) =>
      ds.map((d) => {
        if (drag && drag.kind === "driver" && drag.id === d.id) return d
        if (!d.vehicleId) return d
        const vehicle = vehicles.find((v) => v.id === d.vehicleId)
        if (!vehicle || vehicle.zone !== "road") return d
        const p = roadPath.at(vehicle.progress / 100)
        return { ...d, x: p.x, y: p.y }
      })
    )
  }, [vehicles, drag])

  const isVehicleVisible = useCallback((v: YardVehicle) => typeFilter[v.type] && statusFilter[v.status], [typeFilter, statusFilter])

  const counts = useMemo(() => {
    const visible = vehicles.filter(isVehicleVisible)
    return {
      parked: visible.filter((v) => v.zone === "parked").length,
      road: visible.filter((v) => v.zone === "road").length,
      maintenance: visible.filter((v) => v.zone === "maintenance").length,
    }
  }, [vehicles, isVehicleVisible])

  const toggleType = useCallback((type: VehicleType) => setTypeFilter((f) => ({ ...f, [type]: !f[type] })), [])
  const toggleStatus = useCallback((status: VehicleStatus) => setStatusFilter((f) => ({ ...f, [status]: !f[status] })), [])

  const toSvgPoint = useCallback((clientX: number, clientY: number): Point => {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0 }
    const pt = svg.createSVGPoint()
    pt.x = clientX
    pt.y = clientY
    const ctm = svg.getScreenCTM()
    if (!ctm) return { x: 0, y: 0 }
    const r = pt.matrixTransform(ctm.inverse())
    return { x: r.x, y: r.y }
  }, [])

  // Screen-pixel offset (not viewBox units) — for positioning the plain-HTML popover overlay
  // with CSS left/top, which must match the SVG's actual rendered size, not its 1200x760 viewBox.
  const toScreenOffset = useCallback((clientX: number, clientY: number): Point => {
    const rect = svgRef.current?.getBoundingClientRect() ?? { left: 0, top: 0, width: 1200, height: 760 }
    const px = Math.max(140, Math.min(rect.width - 140, clientX - rect.left))
    const py = Math.max(150, clientY - rect.top)
    return { x: px, y: py }
  }, [])

  const getVehiclePosition = useCallback(
    (v: YardVehicle): Point => {
      if (drag && drag.kind === "vehicle" && drag.id === v.id) return { x: drag.x, y: drag.y }
      if (held && held.id === v.id) return { x: held.x, y: held.y }
      if (v.zone === "road") return roadPath.at(v.progress / 100)
      return { x: v.bx ?? 0, y: v.by ?? 0 }
    },
    [drag, held]
  )

  const getDriverPosition = useCallback(
    (d: YardDriver): Point => {
      if (drag && drag.kind === "driver" && drag.id === d.id) return { x: drag.x, y: drag.y }
      return { x: d.x, y: d.y }
    },
    [drag]
  )

  const onPointerDownVehicle = useCallback(
    (e: React.PointerEvent, v: YardVehicle) => {
      if (v.status === "inactive") return
      e.stopPropagation()
      e.preventDefault()
      const p = toSvgPoint(e.clientX, e.clientY)
      const pos = getVehiclePosition(v)
      setPopover(null)
      setHeld(null)
      setDrag({ kind: "vehicle", id: v.id, dx: p.x - pos.x, dy: p.y - pos.y, x: pos.x, y: pos.y, moved: false, cx: e.clientX, cy: e.clientY })
    },
    [toSvgPoint, getVehiclePosition]
  )

  const onPointerDownDriver = useCallback(
    (e: React.PointerEvent, d: YardDriver) => {
      e.stopPropagation()
      e.preventDefault()
      const p = toSvgPoint(e.clientX, e.clientY)
      const pos = getDriverPosition(d)
      setPopover(null)
      setDrag({ kind: "driver", id: d.id, dx: p.x - pos.x, dy: p.y - pos.y, x: pos.x, y: pos.y, moved: false, cx: e.clientX, cy: e.clientY })
    },
    [toSvgPoint, getDriverPosition]
  )

  const openInfo = useCallback(
    (entityKind: "vehicle" | "driver", id: string, clientX: number, clientY: number) => {
      const { x: px, y: py } = toScreenOffset(clientX, clientY)
      setPopover({ kind: "info", entityKind, id, px, py })
    },
    [toScreenOffset]
  )

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      setDrag((d) => {
        if (!d) return d
        const p = toSvgPoint(e.clientX, e.clientY)
        const moved = d.moved || Math.hypot(e.clientX - d.cx, e.clientY - d.cy) > 4
        return { ...d, x: p.x - d.dx, y: p.y - d.dy, moved }
      })
    },
    [toSvgPoint]
  )

  const onPointerUp = useCallback(
    (e: PointerEvent) => {
      setDrag((d) => {
        if (!d) return d
        if (d.kind === "vehicle") {
          const vehicle = vehicles.find((v) => v.id === d.id)
          if (!vehicle) return null
          if (!d.moved) {
            openInfo("vehicle", vehicle.id, e.clientX, e.clientY)
            return null
          }
          const inRoad = d.y > 545
          const inYard = d.y < 505
          if ((vehicle.zone === "parked" || vehicle.zone === "maintenance") && inRoad) {
            const { x: px, y: py } = toScreenOffset(e.clientX, e.clientY)
            setHeld({ id: vehicle.id, x: d.x, y: d.y })
            setPopover({ kind: "assign", id: vehicle.id, px, py })
            return null
          }
          if (vehicle.zone === "road" && inYard) {
            const { x: px, y: py } = toScreenOffset(e.clientX, e.clientY)
            setHeld({ id: vehicle.id, x: d.x, y: d.y })
            setPopover({ kind: "return", id: vehicle.id, px, py })
            return null
          }
          return null
        }

        const driver = drivers.find((x) => x.id === d.id)
        if (!driver) return null
        if (!d.moved) {
          openInfo("driver", driver.id, e.clientX, e.clientY)
          return null
        }
        setDrivers((ds) => ds.map((x) => (x.id === d.id ? { ...x, x: d.x, y: d.y, vehicleId: null } : x)))
        return null
      })
    },
    [vehicles, drivers, openInfo, toScreenOffset]
  )

  useEffect(() => {
    if (!drag) return
    document.addEventListener("pointermove", onPointerMove)
    document.addEventListener("pointerup", onPointerUp)
    return () => {
      document.removeEventListener("pointermove", onPointerMove)
      document.removeEventListener("pointerup", onPointerUp)
    }
  }, [drag, onPointerMove, onPointerUp])

  const cancelPopover = useCallback(() => {
    setHeld(null)
    setPopover(null)
  }, [])

  const confirmPopover = useCallback(async () => {
    if (!popover || popover.kind === "info") return
    const vehicle = vehicles.find((v) => v.id === popover.id)
    if (!vehicle) {
      cancelPopover()
      return
    }
    setBusy(true)
    try {
      if (popover.kind === "assign") {
        const driverId = drivers.find((d) => d.name === vehicle.driverName)?.id ?? null
        const updated = await setVehicleStatus(vehicle.id, "ontrip", driverId)
        setVehicles((vs) => vs.map((v) => (v.id === vehicle.id ? { ...v, status: updated.status, zone: "road", progress: 4, bx: null, by: null, delayed: false } : v)))
        setDrivers((ds) => ds.map((d) => (d.id === driverId ? { ...d, vehicleId: vehicle.id } : d)))
        showToast(t("✓ {{regNo}} dispatched to the road", { regNo: vehicle.regNo }))
      } else {
        const updated = await setVehicleStatus(vehicle.id, "idle", null)
        const parkSlots = gridSlots(vehicles.filter((v) => v.zone === "parked" && v.id !== vehicle.id).length + 1, PARK_GRID).slots
        const occupied = new Set(vehicles.filter((v) => v.zone === "parked" && v.id !== vehicle.id).map((v) => `${v.bx},${v.by}`))
        const slot = parkSlots.find((s) => !occupied.has(`${s.x},${s.y}`)) ?? parkSlots[0]
        setVehicles((vs) => vs.map((v) => (v.id === vehicle.id ? { ...v, status: updated.status, zone: "parked", bx: slot.x, by: slot.y, route: null, eta: null, delayed: false } : v)))
        const restSlots = gridSlots(drivers.filter((d) => !d.vehicleId).length + 1, REST_GRID).slots
        const restOccupied = new Set(drivers.filter((d) => !d.vehicleId).map((d) => `${Math.round(d.x)},${Math.round(d.y)}`))
        const restSlot = restSlots.find((s) => !restOccupied.has(`${s.x},${s.y}`)) ?? restSlots[0]
        setDrivers((ds) => ds.map((d) => (d.vehicleId === vehicle.id ? { ...d, vehicleId: null, x: restSlot.x, y: restSlot.y } : d)))
        showToast(t("✓ {{regNo}} returned to the yard", { regNo: vehicle.regNo }))
      }
    } catch (err) {
      showToast(errorMessage(err))
    } finally {
      setBusy(false)
      setHeld(null)
      setPopover(null)
    }
  }, [popover, vehicles, drivers, showToast, t, cancelPopover])

  const closePopover = useCallback(() => {
    if (!popover) return
    if (popover.kind === "info") setPopover(null)
    else cancelPopover()
  }, [popover, cancelPopover])

  return {
    t,
    toast,
    showToast,
    svgRef,
    loading,
    error,
    vehicles,
    drivers,
    typeFilter,
    statusFilter,
    toggleType,
    toggleStatus,
    isVehicleVisible,
    counts,
    hoverId,
    setHoverId,
    drag,
    held,
    popover,
    busy,
    getVehiclePosition,
    getDriverPosition,
    onPointerDownVehicle,
    onPointerDownDriver,
    openInfo,
    confirmPopover,
    cancelPopover,
    closePopover,
    reload: load,
  }
}

export type UseFleetYard = ReturnType<typeof useFleetYard>
