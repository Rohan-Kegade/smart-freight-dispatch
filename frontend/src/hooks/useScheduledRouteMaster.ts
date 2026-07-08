import { useCallback, useEffect, useMemo, useState } from "react"
import { useToast } from "@/hooks/useToast"
import { useScheduledRouteForm } from "@/hooks/useScheduledRouteForm"
import { addException, deleteRoute, endRoute, getRoutes, pauseRoute, removeException, updateRoute } from "@/services/scheduledRouteService"
import { getClients } from "@/services/clientService"
import { initialVehicles } from "@/lib/mock-data/vehicles"
import { initialDrivers } from "@/lib/mock-data/drivers"
import { checkAssignmentConflicts, expandRecurrence, nextOccurrenceDate } from "@/lib/scheduled-route-utils"
import type { Client } from "@/types/client"
import type { RecurrencePattern, RouteException, ScheduledRoute, ScheduledRouteDrawerTab, ScheduledRouteStatus } from "@/types/scheduled-route"
import type { VehicleType } from "@/types/vehicle"

const PAGE_SIZE = 15

export function useScheduledRouteMaster() {
  const { toast, showToast } = useToast()

  const [routes, setRoutes] = useState<ScheduledRoute[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    Promise.all([getRoutes(), getClients()]).then(([r, c]) => {
      if (!alive) return
      setRoutes(r)
      setClients(c)
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [])

  const clientById = useMemo(() => new Map(clients.map((c) => [c.id, c])), [clients])
  const vehicleById = useMemo(() => new Map(initialVehicles.map((v) => [v.id, v])), [])
  const driverById = useMemo(() => new Map(initialDrivers.map((d) => [d.id, d])), [])

  const [search, setSearchState] = useState("")
  const [fStatus, setFStatus] = useState<ScheduledRouteStatus | "all">("all")
  const [fPattern, setFPattern] = useState<RecurrencePattern | "all">("all")
  const [fClientId, setFClientId] = useState("all")
  const [fVehicleType, setFVehicleType] = useState<VehicleType | "all">("all")
  const [page, setPage] = useState(1)

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<ScheduledRouteDrawerTab>("info")
  const [selectedRoute, setSelectedRoute] = useState<ScheduledRoute | null>(null)
  const [addModalOpen, setAddModalOpen] = useState(false)

  const rf = useScheduledRouteForm(selectedRoute ?? undefined)

  const nextOccurrenceById = useMemo(() => {
    const map = new Map<string, string | null>()
    routes.forEach((r) => map.set(r.id, nextOccurrenceDate(r)))
    return map
  }, [routes])

  const filtered = useMemo(() => {
    return routes.filter((r) => {
      if (fStatus !== "all" && r.status !== fStatus) return false
      if (fPattern !== "all" && r.recurrence.pattern !== fPattern) return false
      if (fClientId !== "all" && r.clientId !== fClientId) return false
      if (fVehicleType !== "all") {
        const v = r.defaultAssignment.defaultVehicleId ? vehicleById.get(r.defaultAssignment.defaultVehicleId) : null
        if (v?.type !== fVehicleType) return false
      }
      if (search) {
        const q = search.toLowerCase()
        const clientName = clientById.get(r.clientId)?.companyName ?? ""
        if (!r.routeName.toLowerCase().includes(q) && !clientName.toLowerCase().includes(q)) return false
      }
      return true
    })
  }, [routes, fStatus, fPattern, fClientId, fVehicleType, search, clientById, vehicleById])

  const filteredCount = filtered.length
  const totalPages = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageStart = (currentPage - 1) * PAGE_SIZE
  const pageItems = filtered.slice(pageStart, pageStart + PAGE_SIZE)

  const hasActiveFilters = search !== "" || fStatus !== "all" || fPattern !== "all" || fClientId !== "all" || fVehicleType !== "all"

  const onSearchChange = useCallback((v: string) => {
    setSearchState(v)
    setPage(1)
  }, [])
  const onStatusFilterChange = useCallback((v: ScheduledRouteStatus | "all") => {
    setFStatus(v)
    setPage(1)
  }, [])
  const onPatternFilterChange = useCallback((v: RecurrencePattern | "all") => {
    setFPattern(v)
    setPage(1)
  }, [])
  const onClientFilterChange = useCallback((v: string) => {
    setFClientId(v)
    setPage(1)
  }, [])
  const onVehicleTypeFilterChange = useCallback((v: VehicleType | "all") => {
    setFVehicleType(v)
    setPage(1)
  }, [])
  const clearFilters = useCallback(() => {
    setSearchState("")
    setFStatus("all")
    setFPattern("all")
    setFClientId("all")
    setFVehicleType("all")
    setPage(1)
  }, [])

  const prevPage = useCallback(() => setPage((p) => Math.max(1, p - 1)), [])
  const nextPage = useCallback(() => setPage((p) => Math.min(totalPages, p + 1)), [totalPages])
  const goToPage = useCallback((p: number) => setPage(p), [])

  const openRoute = useCallback(
    (r: ScheduledRoute) => {
      setSelectedRoute(r)
      rf.resetForm(r)
      setActiveTab("info")
      setDrawerOpen(true)
    },
    [rf]
  )
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  const conflictWarnings = useMemo(
    () => checkAssignmentConflicts(rf.form, routes, selectedRoute?.id ?? null),
    [rf.form, routes, selectedRoute]
  )

  const saveDrawer = useCallback(async () => {
    const saved = await rf.submit()
    if (!saved) {
      showToast("⚠ Please fix the highlighted fields")
      return
    }
    setRoutes((rs) => rs.map((r) => (r.id === saved.id ? saved : r)))
    setSelectedRoute(saved)
    setDrawerOpen(false)
    showToast(`✓ ${saved.routeName} updated`)
  }, [rf, showToast])

  const applyStatusUpdate = useCallback(
    (updated: ScheduledRoute) => {
      setRoutes((rs) => rs.map((x) => (x.id === updated.id ? updated : x)))
      setSelectedRoute((prev) => (prev?.id === updated.id ? updated : prev))
      if (selectedRoute?.id === updated.id) rf.resetForm(updated)
    },
    [selectedRoute, rf]
  )

  const pause = useCallback(
    async (r: ScheduledRoute) => {
      const updated = await pauseRoute(r.id)
      applyStatusUpdate(updated)
      showToast(`⏸ ${r.routeName} paused — future trips stop generating`)
    },
    [showToast, applyStatusUpdate]
  )
  const end = useCallback(
    async (r: ScheduledRoute) => {
      const updated = await endRoute(r.id)
      applyStatusUpdate(updated)
      showToast(`■ ${r.routeName} ended as of today`)
    },
    [showToast, applyStatusUpdate]
  )
  const reactivate = useCallback(
    async (r: ScheduledRoute) => {
      const updated = await updateRoute(r.id, { status: "active" })
      applyStatusUpdate(updated)
      showToast(`▸ ${r.routeName} reactivated`)
    },
    [showToast, applyStatusUpdate]
  )
  const remove = useCallback(
    async (r: ScheduledRoute) => {
      await deleteRoute(r.id)
      setRoutes((rs) => rs.filter((x) => x.id !== r.id))
      showToast(`✖ ${r.routeName} deleted`)
    },
    [showToast]
  )

  const addRouteException = useCallback(
    async (routeId: string, exception: Omit<RouteException, "id">) => {
      const updated = await addException(routeId, exception)
      setRoutes((rs) => rs.map((x) => (x.id === updated.id ? updated : x)))
      setSelectedRoute(updated)
      showToast("✓ Exception added")
    },
    [showToast]
  )
  const removeRouteException = useCallback(
    async (routeId: string, exceptionId: string) => {
      const updated = await removeException(routeId, exceptionId)
      setRoutes((rs) => rs.map((x) => (x.id === updated.id ? updated : x)))
      setSelectedRoute(updated)
      showToast("Exception removed")
    },
    [showToast]
  )

  const upcomingInstances = useMemo(() => {
    if (!selectedRoute) return []
    const from = new Date().toISOString().slice(0, 10)
    const to = new Date(Date.now() + selectedRoute.generationHorizonDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    return expandRecurrence(selectedRoute, from, to)
  }, [selectedRoute])

  const openAddModal = useCallback(() => setAddModalOpen(true), [])
  const closeAddModal = useCallback(() => setAddModalOpen(false), [])
  const onRouteCreated = useCallback(
    (r: ScheduledRoute) => {
      setRoutes((rs) => [r, ...rs])
      setAddModalOpen(false)
      showToast(`✓ ${r.routeName} created`)
    },
    [showToast]
  )

  const exportAll = useCallback(() => showToast(`⬇ Exporting all ${filteredCount} scheduled routes…`), [filteredCount, showToast])

  const totalCount = routes.length
  const activeCount = useMemo(() => routes.filter((r) => r.status === "active").length, [routes])

  return {
    toast,
    showToast,
    loading,

    routes,
    totalCount,
    activeCount,
    clients,
    clientById,
    vehicleById,
    driverById,

    search,
    fStatus,
    fPattern,
    fClientId,
    fVehicleType,
    hasActiveFilters,
    onSearchChange,
    onStatusFilterChange,
    onPatternFilterChange,
    onClientFilterChange,
    onVehicleTypeFilterChange,
    clearFilters,

    filteredCount,
    pageItems,
    currentPage,
    totalPages,
    pageSize: PAGE_SIZE,
    prevPage,
    nextPage,
    goToPage,
    nextOccurrenceById,

    drawerOpen,
    activeTab,
    setActiveTab,
    selectedRoute,
    rf,
    conflictWarnings,
    openRoute,
    closeDrawer,
    saveDrawer,
    pause,
    end,
    reactivate,
    remove,
    addRouteException,
    removeRouteException,
    upcomingInstances,

    addModalOpen,
    openAddModal,
    closeAddModal,
    onRouteCreated,

    exportAll,
  }
}

export type UseScheduledRouteMaster = ReturnType<typeof useScheduledRouteMaster>
