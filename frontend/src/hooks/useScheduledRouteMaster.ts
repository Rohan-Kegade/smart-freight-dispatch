import { useCallback, useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { useToast } from "@/hooks/useToast"
import { useScheduledRouteForm } from "@/hooks/useScheduledRouteForm"
import { useColumnVisibility, type ColumnDef } from "@/hooks/useColumnVisibility"
import { errorMessage } from "@/services/apiClient"
import { addException, deleteRoute, endRoute, getRoutes, pauseRoute, removeException, updateRoute } from "@/services/scheduledRouteService"
import { getClients } from "@/services/clientService"
import { getVehicles } from "@/services/vehicleService"
import { getDrivers } from "@/services/driverService"
import { checkAssignmentConflicts, expandRecurrence, nextOccurrenceDate } from "@/lib/scheduled-route-utils"
import type { CsvRow } from "@/lib/csv-export"
import { exportRows } from "@/lib/export-utils"
import type { Client } from "@/types/client"
import type { Vehicle } from "@/types/vehicle"
import type { Driver } from "@/types/driver"
import type { RecurrencePattern, RouteException, ScheduledRoute, ScheduledRouteDrawerTab, ScheduledRouteStatus } from "@/types/scheduled-route"
import type { VehicleType } from "@/types/vehicle"
import type { ExportFormat } from "@/types/common"

const PAGE_SIZE = 15

function routeToCsvRow(
  r: ScheduledRoute,
  clientById: Map<string, Client>,
  vehicleById: Map<string, Vehicle>,
  driverById: Map<string, Driver>,
  nextOccurrenceById: Map<string, string | null>
): CsvRow {
  return {
    "Route Name": r.routeName,
    Client: clientById.get(r.clientId)?.companyName ?? "",
    Status: r.status,
    Origin: r.origin.address,
    Destination: r.destination.address,
    "Cargo Type": r.cargoDetails.cargoType,
    "Weight (tons)": r.cargoDetails.weight,
    "Recurrence Pattern": r.recurrence.pattern,
    "Days of Week": r.recurrence.daysOfWeek.join("; "),
    "Start Date": r.recurrence.startDate,
    "End Date": r.recurrence.endDate ?? "",
    "Departure Time": r.recurrence.departureTime,
    "Duration (min)": r.recurrence.estimatedDurationMinutes,
    "Next Occurrence": nextOccurrenceById.get(r.id) ?? "",
    "Default Vehicle": r.defaultAssignment.defaultVehicleId ? (vehicleById.get(r.defaultAssignment.defaultVehicleId)?.regNo ?? "") : "",
    "Default Driver": r.defaultAssignment.defaultDriverId ? (driverById.get(r.defaultAssignment.defaultDriverId)?.name ?? "") : "",
    "Rate Basis": r.rateInfo.basis,
    Rate: r.rateInfo.rate,
  }
}

const COLUMN_STORAGE_KEY = "contracts:columns"

export function useScheduledRouteMaster() {
  const { t } = useTranslation("contracts")
  const { t: tc } = useTranslation("common")
  const { toast, showToast } = useToast()

  const columns: ColumnDef[] = useMemo(
    () => [
      { key: "client", label: t("Client") },
      { key: "route", label: t("Route") },
      { key: "recurrence", label: t("Recurrence") },
      { key: "defaultAssignment", label: t("Default Vehicle / Driver") },
      { key: "status", label: tc("status") },
      { key: "nextOccurrence", label: t("Next Occurrence") },
    ],
    [t, tc]
  )
  const { isVisible: isColumnVisible, toggleColumn, resetColumns } = useColumnVisibility(COLUMN_STORAGE_KEY)

  const [routes, setRoutes] = useState<ScheduledRoute[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadAll = useCallback(() => {
    setLoading(true)
    setError(null)
    return Promise.all([getRoutes(), getClients(), getVehicles(), getDrivers()])
      .then(([r, c, v, d]) => {
        setRoutes(r)
        setClients(c)
        setVehicles(v)
        setDrivers(d)
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    void loadAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const clientById = useMemo(() => new Map(clients.map((c) => [c.id, c])), [clients])
  const vehicleById = useMemo(() => new Map(vehicles.map((v) => [v.id, v])), [vehicles])
  const driverById = useMemo(() => new Map(drivers.map((d) => [d.id, d])), [drivers])

  const [search, setSearchState] = useState("")
  const [fStatus, setFStatus] = useState<ScheduledRouteStatus | "all">("all")
  const [fPattern, setFPattern] = useState<RecurrencePattern | "all">("all")
  const [fClientId, setFClientId] = useState("all")
  const [fVehicleType, setFVehicleType] = useState<VehicleType | "all">("all")
  const [sel, setSel] = useState<Record<string, boolean>>({})
  const [page, setPage] = useState(1)

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<ScheduledRouteDrawerTab>("info")
  const [selectedRoute, setSelectedRoute] = useState<ScheduledRoute | null>(null)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [viewRoute, setViewRoute] = useState<ScheduledRoute | null>(null)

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

  const selCount = Object.keys(sel).length
  const allSelected = filteredCount > 0 && filtered.every((r) => sel[r.id])

  const toggleSelect = useCallback((id: string) => {
    setSel((s) => {
      const next = { ...s }
      if (next[id]) delete next[id]
      else next[id] = true
      return next
    })
  }, [])

  const toggleSelectAll = useCallback(() => {
    setSel((s) => {
      const allCurrentlySelected = filteredCount > 0 && filtered.every((r) => s[r.id])
      const next = { ...s }
      if (allCurrentlySelected) {
        filtered.forEach((r) => delete next[r.id])
      } else {
        filtered.forEach((r) => {
          next[r.id] = true
        })
      }
      return next
    })
  }, [filtered, filteredCount])

  const clearSelection = useCallback(() => setSel({}), [])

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

  const openRouteView = useCallback((r: ScheduledRoute) => setViewRoute(r), [])
  const closeRouteView = useCallback(() => setViewRoute(null), [])

  const conflictWarnings = useMemo(
    () => checkAssignmentConflicts(rf.form, routes, selectedRoute?.id ?? null),
    [rf.form, routes, selectedRoute]
  )

  const saveDrawer = useCallback(async () => {
    try {
      const saved = await rf.submit()
      if (!saved) {
        showToast(t("⚠ Please fix the highlighted fields"))
        return
      }
      setRoutes((rs) => rs.map((r) => (r.id === saved.id ? saved : r)))
      setSelectedRoute(saved)
      setDrawerOpen(false)
      showToast(t("✓ {{routeName}} updated", { routeName: saved.routeName }))
    } catch (err) {
      showToast(errorMessage(err))
    }
  }, [rf, showToast, t])

  const applyStatusUpdate = useCallback(
    (updated: ScheduledRoute) => {
      setRoutes((rs) => rs.map((x) => (x.id === updated.id ? updated : x)))
      setSelectedRoute((prev) => (prev?.id === updated.id ? updated : prev))
      setViewRoute((prev) => (prev?.id === updated.id ? updated : prev))
      if (selectedRoute?.id === updated.id) rf.resetForm(updated)
    },
    [selectedRoute, rf]
  )

  const pause = useCallback(
    async (r: ScheduledRoute) => {
      try {
        const updated = await pauseRoute(r.id)
        applyStatusUpdate(updated)
        showToast(t("⏸ {{routeName}} paused — future trips stop generating", { routeName: r.routeName }))
      } catch (err) {
        showToast(errorMessage(err))
      }
    },
    [showToast, applyStatusUpdate, t]
  )
  const end = useCallback(
    async (r: ScheduledRoute) => {
      try {
        const updated = await endRoute(r.id)
        applyStatusUpdate(updated)
        showToast(t("■ {{routeName}} ended as of today", { routeName: r.routeName }))
      } catch (err) {
        showToast(errorMessage(err))
      }
    },
    [showToast, applyStatusUpdate, t]
  )
  const reactivate = useCallback(
    async (r: ScheduledRoute) => {
      try {
        const updated = await updateRoute(r.id, { status: "active" })
        applyStatusUpdate(updated)
        showToast(t("▸ {{routeName}} reactivated", { routeName: r.routeName }))
      } catch (err) {
        showToast(errorMessage(err))
      }
    },
    [showToast, applyStatusUpdate, t]
  )
  const remove = useCallback(
    async (r: ScheduledRoute) => {
      try {
        await deleteRoute(r.id)
        setRoutes((rs) => rs.filter((x) => x.id !== r.id))
        showToast(t("✖ {{routeName}} deleted", { routeName: r.routeName }))
        return true
      } catch (err) {
        showToast(errorMessage(err))
        return false
      }
    },
    [showToast, t]
  )

  /** Uses allSettled rather than all — a guard rejecting one route must not hide the others'
   *  already-applied backend updates behind a single thrown error. Routes that failed stay
   *  selected so the user can see which ones need attention. */
  const bulkApply = useCallback(
    async (action: (id: string) => Promise<ScheduledRoute>, successMsg: (count: number) => string) => {
      const ids = Object.keys(sel)
      const results = await Promise.allSettled(ids.map((id) => action(id)))
      const succeeded = results.filter((r): r is PromiseFulfilledResult<ScheduledRoute> => r.status === "fulfilled").map((r) => r.value)
      const failed = results.filter((r): r is PromiseRejectedResult => r.status === "rejected")

      const byId = new Map(succeeded.map((r) => [r.id, r]))
      setRoutes((rs) => rs.map((r) => byId.get(r.id) ?? r))
      setSel((s) => {
        const next = { ...s }
        for (const r of succeeded) delete next[r.id]
        return next
      })

      if (failed.length === 0) {
        showToast(successMsg(succeeded.length))
      } else if (succeeded.length === 0) {
        showToast(errorMessage(failed[0].reason))
      } else {
        showToast(t("✓ {{ok}} updated — {{failCount}} failed: {{reason}}", { ok: succeeded.length, failCount: failed.length, reason: errorMessage(failed[0].reason) }))
      }
    },
    [sel, showToast, t]
  )
  const bulkPause = useCallback(
    () => bulkApply(pauseRoute, (count) => t("⏸ {{count}} routes paused", { count })),
    [bulkApply, t]
  )
  const bulkEnd = useCallback(
    () => bulkApply(endRoute, (count) => t("■ {{count}} routes ended", { count })),
    [bulkApply, t]
  )
  const bulkReactivate = useCallback(
    () => bulkApply((id) => updateRoute(id, { status: "active" }), (count) => t("▸ {{count}} routes reactivated", { count })),
    [bulkApply, t]
  )
  const bulkExport = useCallback(
    (format: ExportFormat) => {
      const rows = routes.filter((r) => sel[r.id]).map((r) => routeToCsvRow(r, clientById, vehicleById, driverById, nextOccurrenceById))
      exportRows("scheduled-routes", format, rows)
      showToast(t("⬇ Exported {{count}} scheduled routes", { count: selCount }))
    },
    [routes, sel, selCount, clientById, vehicleById, driverById, nextOccurrenceById, showToast, t]
  )

  const addRouteException = useCallback(
    async (routeId: string, exception: Omit<RouteException, "id">) => {
      try {
        const updated = await addException(routeId, exception)
        setRoutes((rs) => rs.map((x) => (x.id === updated.id ? updated : x)))
        setSelectedRoute(updated)
        showToast(t("✓ Exception added"))
      } catch (err) {
        showToast(errorMessage(err))
      }
    },
    [showToast, t]
  )
  const removeRouteException = useCallback(
    async (routeId: string, exceptionId: string) => {
      try {
        const updated = await removeException(routeId, exceptionId)
        setRoutes((rs) => rs.map((x) => (x.id === updated.id ? updated : x)))
        setSelectedRoute(updated)
        showToast(t("Exception removed"))
      } catch (err) {
        showToast(errorMessage(err))
      }
    },
    [showToast]
  )

  const upcomingInstances = useMemo(() => {
    if (!selectedRoute) return []
    const from = new Date().toISOString().slice(0, 10)
    const to = new Date(Date.now() + selectedRoute.generationHorizonDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    return expandRecurrence(selectedRoute, from, to)
  }, [selectedRoute])

  // Same shape as upcomingInstances but sourced from viewRoute — the view screen's delete
  // guard needs this independent of whether the edit drawer is (or ever was) open.
  const viewUpcomingInstances = useMemo(() => {
    if (!viewRoute) return []
    const from = new Date().toISOString().slice(0, 10)
    const to = new Date(Date.now() + viewRoute.generationHorizonDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    return expandRecurrence(viewRoute, from, to)
  }, [viewRoute])

  const openAddModal = useCallback(() => setAddModalOpen(true), [])
  const closeAddModal = useCallback(() => setAddModalOpen(false), [])
  const onRouteCreated = useCallback(
    (r: ScheduledRoute) => {
      setRoutes((rs) => [r, ...rs])
      setAddModalOpen(false)
      showToast(t("✓ {{routeName}} created", { routeName: r.routeName }))
    },
    [showToast, t]
  )

  const exportAll = useCallback(
    (format: ExportFormat) => {
      const rows = filtered.map((r) => routeToCsvRow(r, clientById, vehicleById, driverById, nextOccurrenceById))
      exportRows("scheduled-routes", format, rows)
      showToast(t("⬇ Exported all {{count}} scheduled routes", { count: filteredCount }))
    },
    [filtered, clientById, vehicleById, driverById, nextOccurrenceById, filteredCount, showToast, t]
  )

  const totalCount = routes.length
  const activeCount = useMemo(() => routes.filter((r) => r.status === "active").length, [routes])

  return {
    toast,
    showToast,
    loading,
    error,
    reload: loadAll,

    routes,
    totalCount,
    activeCount,
    clients,
    vehicles,
    drivers,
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

    sel,
    selCount,
    allSelected,
    toggleSelect,
    toggleSelectAll,
    clearSelection,
    bulkPause,
    bulkEnd,
    bulkReactivate,
    bulkExport,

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

    viewRoute,
    viewUpcomingInstances,
    openRouteView,
    closeRouteView,

    addModalOpen,
    openAddModal,
    closeAddModal,
    onRouteCreated,

    exportAll,

    columns,
    isColumnVisible,
    toggleColumn,
    resetColumns,
  }
}

export type UseScheduledRouteMaster = ReturnType<typeof useScheduledRouteMaster>
