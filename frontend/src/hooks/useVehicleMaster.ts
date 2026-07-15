import { useCallback, useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { useToast } from "@/hooks/useToast"
import { useColumnVisibility, type ColumnDef } from "@/hooks/useColumnVisibility"
import { errorMessage } from "@/services/apiClient"
import { createVehicle, deleteVehicle as deleteVehicleApi, getVehicles, setVehicleStatus, updateVehicle } from "@/services/vehicleService"
import { vehicleCompliance } from "@/lib/vehicle-utils"
import type { CsvRow } from "@/lib/csv-export"
import { exportRows } from "@/lib/export-utils"
import type {
  ComplianceStatus,
  DrawerMode,
  DrawerTab,
  Vehicle,
  VehicleForm,
  VehicleStatus,
  VehicleType,
  ViewMode,
} from "@/types/vehicle"
import type { ExportFormat } from "@/types/common"

const PAGE_SIZE = 15

function blankForm(): VehicleForm {
  return {
    id: null,
    regNo: "",
    type: "mini",
    make: "",
    model: "",
    year: "",
    ownership: "Owned",
    maxWeight: "",
    maxVolume: "",
    l: "",
    w: "",
    h: "",
    cargo: [],
    tailLift: false,
    gps: true,
    tempRange: "",
    location: "Pune Depot",
    locationLat: null,
    locationLng: null,
    status: "idle",
    driver: null,
    rcExpiry: "",
    insPolicy: "",
    insExpiry: "",
    fitnessExpiry: "",
    permitType: "National",
    permitExpiry: "",
    pucExpiry: "",
    lastServiceDate: "",
    lastOdo: "",
    nextServiceDate: "",
    nextKm: "",
    maintHistory: [],
    trips: [],
    util: { trips: 0, km: 0, idleDays: 0 },
  }
}

function vehicleToForm(v: Vehicle): VehicleForm {
  return {
    id: v.id,
    regNo: v.regNo,
    type: v.type,
    make: v.make,
    model: v.model,
    year: String(v.year),
    ownership: v.ownership,
    maxWeight: String(v.maxWeight),
    maxVolume: String(v.maxVolume),
    l: v.l,
    w: v.w,
    h: v.h,
    cargo: [...v.cargo],
    tailLift: v.tailLift,
    gps: v.gps,
    tempRange: v.tempRange,
    location: v.location,
    locationLat: v.locationLat,
    locationLng: v.locationLng,
    status: v.status,
    driver: v.driver,
    rcExpiry: v.rcExpiry,
    insPolicy: v.insPolicy,
    insExpiry: v.insExpiry,
    fitnessExpiry: v.fitnessExpiry,
    permitType: v.permitType,
    permitExpiry: v.permitExpiry,
    pucExpiry: v.pucExpiry,
    lastServiceDate: v.lastServiceDate,
    lastOdo: String(v.lastOdo),
    nextServiceDate: v.nextServiceDate,
    nextKm: String(v.nextKm),
    maintHistory: v.maintHistory,
    trips: v.trips,
    util: v.util,
  }
}

function vehicleToCsvRow(v: Vehicle): CsvRow {
  return {
    "Registration No.": v.regNo,
    Type: v.type,
    Status: v.status,
    Make: v.make,
    Model: v.model,
    Year: v.year,
    Ownership: v.ownership,
    "Max Weight (t)": v.maxWeight,
    "Max Volume (cbm)": v.maxVolume,
    "Base Depot": v.location,
    Driver: v.driver,
    "Insurance Expiry": v.insExpiry,
    "Fitness Expiry": v.fitnessExpiry,
    "Permit Type": v.permitType,
    "Permit Expiry": v.permitExpiry,
    "PUC Expiry": v.pucExpiry,
  }
}

export interface FormErrors {
  regNo?: string
  type?: string
  year?: string
  location?: string
  maxWeight?: string
  maxVolume?: string
  insExpiry?: string
  rcExpiry?: string
  fitnessExpiry?: string
  permitExpiry?: string
  pucExpiry?: string
}

// The matching engine hard-blocks a vehicle from every future match the moment ANY of these five
// documents is missing or expired (see backend documentExpiredForRun) — required only when adding
// so existing vehicles already missing one aren't suddenly unsaveable over an unrelated edit.
function validateForm(f: VehicleForm, t: (key: string) => string): FormErrors {
  const e: FormErrors = {}
  const isAdd = !f.id
  if (!f.regNo.trim()) e.regNo = t("Registration number is required")
  if (!f.type) e.type = t("Select a type")
  if (f.year === "" || isNaN(+f.year) || +f.year < 1990 || +f.year > 2027) e.year = t("Enter a year 1990–2027")
  if (!f.location.trim()) e.location = t("Base depot is required")
  if (f.maxWeight === "" || isNaN(+f.maxWeight) || +f.maxWeight <= 0) e.maxWeight = t("Enter capacity in tons (> 0)")
  if (f.maxVolume !== "" && (isNaN(+f.maxVolume) || +f.maxVolume < 0)) e.maxVolume = t("Invalid volume")
  if (!f.insExpiry) e.insExpiry = t("Insurance expiry is required")
  if (isAdd) {
    if (!f.rcExpiry) e.rcExpiry = t("RC expiry is required")
    if (!f.fitnessExpiry) e.fitnessExpiry = t("Fitness certificate expiry is required")
    if (!f.permitExpiry) e.permitExpiry = t("Permit expiry is required")
    if (!f.pucExpiry) e.pucExpiry = t("PUC expiry is required")
  }
  return e
}

const COLUMN_STORAGE_KEY = "fleet:columns"

export function useVehicleMaster() {
  const { toast, showToast } = useToast()
  const { t } = useTranslation("fleet")
  const { t: tc } = useTranslation("common")

  const columns: ColumnDef[] = useMemo(
    () => [
      { key: "type", label: t("Type") },
      { key: "status", label: tc("status") },
      { key: "capacity", label: t("Capacity") },
      { key: "compatibility", label: t("Compatibility") },
      { key: "location", label: t("Location") },
      { key: "insurance", label: t("Insurance") },
      { key: "fitnessPermit", label: t("Fitness / Permit") },
      { key: "nextMaint", label: t("Next Maint.") },
      { key: "driver", label: t("Driver") },
    ],
    [t, tc]
  )
  const { isVisible: isColumnVisible, toggleColumn, resetColumns } = useColumnVisibility(COLUMN_STORAGE_KEY)

  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const loadVehicles = useCallback(() => {
    setLoading(true)
    setError(null)
    return getVehicles()
      .then((vs) => setVehicles(vs))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    void loadVehicles()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [search, setSearchState] = useState("")
  const [fType, setFType] = useState<VehicleType | "all">("all")
  const [fStatus, setFStatus] = useState<VehicleStatus | "all">("all")
  const [fCompliance, setFCompliance] = useState<ComplianceStatus | "all">("all")
  const [view, setView] = useState<ViewMode>("table")
  const [sel, setSel] = useState<Record<string, boolean>>({})
  const [page, setPage] = useState(1)

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerMode, setDrawerMode] = useState<DrawerMode>("edit")
  const [activeTab, setActiveTab] = useState<DrawerTab>("basic")
  const [form, setForm] = useState<VehicleForm>(blankForm)
  const [viewVehicle, setViewVehicle] = useState<Vehicle | null>(null)

  const setFormField = useCallback(<K extends keyof VehicleForm>(key: K, value: VehicleForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
  }, [])

  const filtered = useMemo(() => {
    return vehicles.filter((v) => {
      if (fType !== "all" && v.type !== fType) return false
      if (fStatus !== "all" && v.status !== fStatus) return false
      if (fCompliance !== "all" && vehicleCompliance(v) !== fCompliance) return false
      if (search) {
        const q = search.toLowerCase()
        if (!(v.regNo.toLowerCase().includes(q) || `${v.make} ${v.model}`.toLowerCase().includes(q))) return false
      }
      return true
    })
  }, [vehicles, fType, fStatus, fCompliance, search])

  const filteredCount = filtered.length
  const totalPages = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageStart = (currentPage - 1) * PAGE_SIZE
  const pageItems = filtered.slice(pageStart, pageStart + PAGE_SIZE)

  const hasActiveFilters = search !== "" || fType !== "all" || fStatus !== "all" || fCompliance !== "all"

  const onSearchChange = useCallback((value: string) => {
    setSearchState(value)
    setPage(1)
  }, [])
  const onTypeFilterChange = useCallback((value: VehicleType | "all") => {
    setFType(value)
    setPage(1)
  }, [])
  const onStatusFilterChange = useCallback((value: VehicleStatus | "all") => {
    setFStatus(value)
    setPage(1)
  }, [])
  const onComplianceFilterChange = useCallback((value: ComplianceStatus | "all") => {
    setFCompliance(value)
    setPage(1)
  }, [])
  const clearFilters = useCallback(() => {
    setSearchState("")
    setFType("all")
    setFStatus("all")
    setFCompliance("all")
    setPage(1)
  }, [])

  const selCount = Object.keys(sel).length
  const allSelected = filteredCount > 0 && filtered.every((v) => sel[v.id])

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
      const allCurrentlySelected = filteredCount > 0 && filtered.every((v) => s[v.id])
      const next = { ...s }
      if (allCurrentlySelected) {
        filtered.forEach((v) => delete next[v.id])
      } else {
        filtered.forEach((v) => {
          next[v.id] = true
        })
      }
      return next
    })
  }, [filtered, filteredCount])

  const clearSelection = useCallback(() => setSel({}), [])

  /** Uses allSettled rather than all — a guard rejecting one vehicle (e.g. an active trip) must
   *  not hide the others' already-applied backend updates behind a single thrown error. Vehicles
   *  that failed stay selected so the user can see which ones need attention. */
  const bulkSetStatus = useCallback(
    async (status: VehicleStatus, label: string) => {
      const ids = Object.keys(sel)
      const results = await Promise.allSettled(ids.map((id) => setVehicleStatus(id, status)))
      const succeeded = results.filter((r): r is PromiseFulfilledResult<Vehicle> => r.status === "fulfilled").map((r) => r.value)
      const failed = results.filter((r): r is PromiseRejectedResult => r.status === "rejected")

      const byId = new Map(succeeded.map((v) => [v.id, v]))
      setVehicles((vs) => vs.map((v) => byId.get(v.id) ?? v))
      setSel((s) => {
        const next = { ...s }
        for (const v of succeeded) delete next[v.id]
        return next
      })

      if (failed.length === 0) {
        showToast(t("✓ {{count}} vehicles set to {{label}}", { count: succeeded.length, label }))
      } else if (succeeded.length === 0) {
        showToast(errorMessage(failed[0].reason))
      } else {
        showToast(t("✓ {{ok}} set to {{label}} — {{failCount}} failed: {{reason}}", { ok: succeeded.length, label, failCount: failed.length, reason: errorMessage(failed[0].reason) }))
      }
    },
    [sel, showToast, t]
  )
  const bulkExport = useCallback(
    (format: ExportFormat) => {
      exportRows("vehicles", format, vehicles.filter((v) => sel[v.id]).map(vehicleToCsvRow))
      showToast(t("⬇ Exported {{count}} vehicles", { count: selCount }))
    },
    [vehicles, sel, selCount, showToast, t]
  )

  const exportAll = useCallback(
    (format: ExportFormat) => {
      exportRows("vehicles", format, filtered.map(vehicleToCsvRow))
      showToast(t("⬇ Exported all {{count}} vehicles", { count: filteredCount }))
    },
    [filtered, filteredCount, showToast, t]
  )

  const prevPage = useCallback(() => setPage((p) => Math.max(1, p - 1)), [])
  const nextPage = useCallback(() => setPage((p) => Math.min(totalPages, p + 1)), [totalPages])
  const goToPage = useCallback((p: number) => setPage(p), [])

  const openAdd = useCallback(() => {
    setDrawerMode("add")
    setActiveTab("basic")
    setForm(blankForm())
    setDrawerOpen(true)
  }, [])
  const openVehicle = useCallback((v: Vehicle) => {
    setDrawerMode("edit")
    setActiveTab("basic")
    setForm(vehicleToForm(v))
    setDrawerOpen(true)
  }, [])
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  const openVehicleView = useCallback((v: Vehicle) => setViewVehicle(v), [])
  const closeVehicleView = useCallback(() => setViewVehicle(null), [])

  const toggleCargo = useCallback((tag: string) => {
    setForm((f) => {
      const has = f.cargo.includes(tag)
      return { ...f, cargo: has ? f.cargo.filter((c) => c !== tag) : [...f.cargo, tag] }
    })
  }, [])
  const toggleTailLift = useCallback(() => setForm((f) => ({ ...f, tailLift: !f.tailLift })), [])
  const toggleGps = useCallback(() => setForm((f) => ({ ...f, gps: !f.gps })), [])

  const toggleMaintenanceStatus = useCallback(async () => {
    const next: VehicleStatus = form.status === "maintenance" ? "idle" : "maintenance"
    setForm((f) => ({ ...f, status: next }))
    if (form.id) {
      const id = form.id
      try {
        const updated = await setVehicleStatus(id, next)
        setVehicles((vs) => vs.map((v) => (v.id === id ? updated : v)))
        setForm((f) => (f.id === id ? { ...f, status: updated.status, driver: updated.driver } : f))
      } catch (err) {
        showToast(errorMessage(err))
        return
      }
    }
    showToast(t("Status updated — matching pool refreshed"))
  }, [form.status, form.id, showToast, t])

  const toggleVehicleActive = useCallback(
    async (v: Vehicle) => {
      const next: VehicleStatus = v.status === "inactive" ? "idle" : "inactive"
      try {
        const updated = await setVehicleStatus(v.id, next)
        setVehicles((vs) => vs.map((x) => (x.id === v.id ? updated : x)))
        setViewVehicle((prev) => (prev?.id === v.id ? updated : prev))
        showToast(
          next === "inactive"
            ? t("Vehicle {{regNo}} deactivated", { regNo: v.regNo })
            : t("Vehicle {{regNo}} reactivated", { regNo: v.regNo })
        )
      } catch (err) {
        showToast(errorMessage(err))
      }
    },
    [showToast, t]
  )

  const deleteVehicle = useCallback(
    async (id: string, regNo: string) => {
      try {
        await deleteVehicleApi(id)
        setVehicles((vs) => vs.filter((x) => x.id !== id))
        showToast(t("✖ {{regNo}} deleted", { regNo }))
        return true
      } catch (err) {
        showToast(errorMessage(err))
        return false
      }
    },
    [showToast, t]
  )

  const viewDriverProfile = useCallback(
    (driverName: string) => {
      showToast(t("▸ Driver profile — {{driverName}}", { driverName }))
    },
    [showToast, t]
  )

  const errors = useMemo(() => validateForm(form, t), [form, t])

  const saveForm = useCallback(async () => {
    const errs = validateForm(form, t)
    if (Object.keys(errs).length > 0) {
      setActiveTab(errs.regNo || errs.type || errs.year || errs.location || errs.maxWeight || errs.maxVolume ? "basic" : "compliance")
      showToast(t("⚠ Please fix the highlighted fields"))
      return
    }
    setSubmitting(true)
    try {
      const saved = form.id ? await updateVehicle(form.id, form) : await createVehicle(form)
      setVehicles((vs) => (form.id ? vs.map((v) => (v.id === saved.id ? saved : v)) : [saved, ...vs]))
      setDrawerOpen(false)
      showToast(form.id ? t("✓ Vehicle {{regNo}} updated", { regNo: saved.regNo }) : t("✓ Vehicle {{regNo}} added", { regNo: saved.regNo }))
    } catch (err) {
      showToast(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }, [form, showToast, t])

  const totalCount = vehicles.length
  const complianceRiskCount = useMemo(() => vehicles.filter((v) => vehicleCompliance(v) !== "valid").length, [vehicles])

  return {
    toast,
    showToast,
    vehicles,
    loading,
    error,
    reload: loadVehicles,
    submitting,
    totalCount,
    complianceRiskCount,

    search,
    fType,
    fStatus,
    fCompliance,
    hasActiveFilters,
    onSearchChange,
    onTypeFilterChange,
    onStatusFilterChange,
    onComplianceFilterChange,
    clearFilters,

    view,
    setView,

    filtered,
    filteredCount,
    pageItems,
    currentPage,
    totalPages,
    pageSize: PAGE_SIZE,
    prevPage,
    nextPage,
    goToPage,

    sel,
    selCount,
    allSelected,
    toggleSelect,
    toggleSelectAll,
    clearSelection,
    bulkSetStatus,
    bulkExport,
    exportAll,

    drawerOpen,
    drawerMode,
    activeTab,
    setActiveTab,
    form,
    errors,
    setFormField,
    toggleCargo,
    toggleTailLift,
    toggleGps,
    toggleMaintenanceStatus,
    saveForm,
    openAdd,
    openVehicle,
    closeDrawer,
    toggleVehicleActive,
    deleteVehicle,
    viewDriverProfile,

    viewVehicle,
    openVehicleView,
    closeVehicleView,

    columns,
    isColumnVisible,
    toggleColumn,
    resetColumns,
  }
}

export type UseVehicleMaster = ReturnType<typeof useVehicleMaster>
