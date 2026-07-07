import { useCallback, useMemo, useState } from "react"
import { useToast } from "@/hooks/useToast"
import { initialVehicles } from "@/lib/mock-data/vehicles"
import { vehicleCompliance } from "@/lib/vehicle-utils"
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

export interface FormErrors {
  regNo?: string
  type?: string
  year?: string
  maxWeight?: string
  maxVolume?: string
  insExpiry?: string
}

function validateForm(f: VehicleForm): FormErrors {
  const e: FormErrors = {}
  if (!f.regNo.trim()) e.regNo = "Registration number is required"
  if (!f.type) e.type = "Select a type"
  if (f.year !== "" && (isNaN(+f.year) || +f.year < 1990 || +f.year > 2027)) e.year = "Enter a year 1990–2027"
  if (f.maxWeight === "" || isNaN(+f.maxWeight) || +f.maxWeight <= 0) e.maxWeight = "Enter capacity in tons (> 0)"
  if (f.maxVolume !== "" && (isNaN(+f.maxVolume) || +f.maxVolume < 0)) e.maxVolume = "Invalid volume"
  if (!f.insExpiry) e.insExpiry = "Insurance expiry is required"
  return e
}

export function useVehicleMaster() {
  const { toast, showToast } = useToast()

  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles)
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

  const bulkSetStatus = useCallback(
    (status: VehicleStatus, label: string) => {
      setVehicles((vs) => vs.map((v) => (sel[v.id] ? { ...v, status, driver: status === "ontrip" ? v.driver : null } : v)))
      showToast(`✓ ${selCount} vehicles set to ${label}`)
      setSel({})
    },
    [sel, selCount, showToast]
  )
  const bulkExport = useCallback(() => {
    showToast(`⬇ Exporting ${selCount} vehicles…`)
  }, [selCount, showToast])

  const exportAll = useCallback(() => {
    showToast(`⬇ Exporting all ${filteredCount} vehicles…`)
  }, [filteredCount, showToast])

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

  const toggleCargo = useCallback((tag: string) => {
    setForm((f) => {
      const has = f.cargo.includes(tag)
      return { ...f, cargo: has ? f.cargo.filter((c) => c !== tag) : [...f.cargo, tag] }
    })
  }, [])
  const toggleTailLift = useCallback(() => setForm((f) => ({ ...f, tailLift: !f.tailLift })), [])
  const toggleGps = useCallback(() => setForm((f) => ({ ...f, gps: !f.gps })), [])

  const toggleMaintenanceStatus = useCallback(() => {
    const next: VehicleStatus = form.status === "maintenance" ? "idle" : "maintenance"
    setForm((f) => ({ ...f, status: next }))
    if (form.id) {
      const id = form.id
      setVehicles((vs) =>
        vs.map((v) => (v.id === id ? { ...v, status: next, driver: next === "maintenance" ? null : v.driver } : v))
      )
    }
    showToast("Status updated — matching pool refreshed")
  }, [form.status, form.id, showToast])

  const deactivateVehicle = useCallback(
    (v: Vehicle) => {
      setVehicles((vs) => vs.map((x) => (x.id === v.id ? { ...x, status: "inactive" as VehicleStatus, driver: null } : x)))
      showToast(`Vehicle ${v.regNo} deactivated`)
    },
    [showToast]
  )

  const viewDriverProfile = useCallback(
    (driverName: string) => {
      showToast(`▸ Driver profile — ${driverName}`)
    },
    [showToast]
  )

  const errors = useMemo(() => validateForm(form), [form])

  const saveForm = useCallback(() => {
    const errs = validateForm(form)
    if (Object.keys(errs).length > 0) {
      setActiveTab(errs.regNo || errs.type || errs.year || errs.maxWeight || errs.maxVolume ? "basic" : "compliance")
      showToast("⚠ Please fix the highlighted fields")
      return
    }
    const maxWeight = Number(form.maxWeight)
    const maxVolume = form.maxVolume === "" ? 0 : Number(form.maxVolume)
    const year = form.year === "" ? new Date().getFullYear() : Number(form.year)
    const lastOdo = form.lastOdo === "" ? 0 : Number(form.lastOdo)
    const nextKm = form.nextKm === "" ? 0 : Number(form.nextKm)
    const record = {
      regNo: form.regNo,
      type: form.type,
      status: form.status,
      make: form.make,
      model: form.model,
      year,
      ownership: form.ownership,
      maxWeight,
      maxVolume,
      l: form.l,
      w: form.w,
      h: form.h,
      cargo: [...form.cargo],
      tailLift: form.tailLift,
      gps: form.gps,
      tempRange: form.tempRange,
      location: form.location,
      driver: form.status === "ontrip" ? form.driver : null,
      rcExpiry: form.rcExpiry,
      insPolicy: form.insPolicy,
      insExpiry: form.insExpiry,
      fitnessExpiry: form.fitnessExpiry,
      permitType: form.permitType,
      permitExpiry: form.permitExpiry,
      pucExpiry: form.pucExpiry,
      lastServiceDate: form.lastServiceDate,
      lastOdo,
      nextServiceDate: form.nextServiceDate,
      nextKm,
      maintHistory: form.maintHistory,
      trips: form.trips,
      util: form.util,
    }
    setVehicles((vs) => {
      if (form.id) {
        return vs.map((v) => (v.id === form.id ? { ...v, ...record } : v))
      }
      const id = `V${vs.length + 1}-${Date.now().toString().slice(-4)}`
      return [...vs, { id, ...record }]
    })
    setDrawerOpen(false)
    showToast(form.id ? `✓ Vehicle ${form.regNo} updated` : `✓ Vehicle ${form.regNo} added`)
  }, [form, showToast])

  const totalCount = vehicles.length
  const complianceRiskCount = useMemo(() => vehicles.filter((v) => vehicleCompliance(v) !== "valid").length, [vehicles])

  return {
    toast,
    showToast,
    vehicles,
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
    deactivateVehicle,
    viewDriverProfile,
  }
}

export type UseVehicleMaster = ReturnType<typeof useVehicleMaster>
