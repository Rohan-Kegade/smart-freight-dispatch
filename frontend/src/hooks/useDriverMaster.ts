import { useCallback, useMemo, useState } from "react"
import { useToast } from "@/hooks/useToast"
import { initialDrivers } from "@/lib/mock-data/drivers"
import { driverCompliance, driverTags, dutyDayLimit, dutyWeekLimit } from "@/lib/driver-utils"
import type {
  ComplianceStatus,
  Driver,
  DriverDrawerMode,
  DriverDrawerTab,
  DriverForm,
  DriverStatus,
  DriverViewMode,
  LicenseClass,
  ShiftPreference,
} from "@/types/driver"

const PAGE_SIZE = 10
const CERT_DEFAULT_EXPIRY = "2027-06-30"

function blankForm(): DriverForm {
  return {
    id: null,
    name: "",
    initials: "",
    empId: "",
    phone: "",
    status: "idle",
    employmentType: "Full-time",
    depot: "Pune Depot",
    emergency: "",
    address: "",
    doj: "",
    classes: ["LMV"],
    licenseNo: "",
    authority: "Maharashtra RTO",
    licenseExpiry: "",
    hazmatExpiry: "",
    refrigeratedExpiry: "",
    oversizedExpiry: "",
    defensiveExpiry: "",
    dutyToday: 0,
    dutyWeek: 0,
    weekHrs: [0, 0, 0, 0, 0, 0, 0],
    shiftPref: "Day",
    assignVehicle: "",
    assignRoute: "",
    rating: 0,
    leave: [],
    trips: [],
    stats: { trips: 0, distance: 0, onTime: 0, incidents: 0 },
  }
}

function driverToForm(d: Driver): DriverForm {
  return { ...d, classes: [...d.classes], leave: [...d.leave], trips: [...d.trips], weekHrs: [...d.weekHrs] }
}

export interface FormErrors {
  name?: string
  phone?: string
  licenseExpiry?: string
  classes?: string
}

function validateForm(f: DriverForm): FormErrors {
  const e: FormErrors = {}
  if (!f.name.trim()) e.name = "Driver name is required"
  if (!f.phone.trim()) e.phone = "Phone number is required"
  if (!f.licenseExpiry) e.licenseExpiry = "License expiry is required"
  if (!f.classes.length) e.classes = "Select at least one license class"
  return e
}

export function useDriverMaster() {
  const { toast, showToast } = useToast()

  const [drivers, setDrivers] = useState<Driver[]>(initialDrivers)
  const [search, setSearchState] = useState("")
  const [fStatus, setFStatus] = useState<DriverStatus | "all">("all")
  const [fClass, setFClass] = useState<string>("all")
  const [fCompliance, setFCompliance] = useState<ComplianceStatus | "all">("all")
  const [view, setView] = useState<DriverViewMode>("table")
  const [sel, setSel] = useState<Record<string, boolean>>({})
  const [page, setPage] = useState(1)

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerMode, setDrawerMode] = useState<DriverDrawerMode>("edit")
  const [activeTab, setActiveTab] = useState<DriverDrawerTab>("basic")
  const [form, setForm] = useState<DriverForm>(blankForm)

  const setFormField = useCallback(<K extends keyof DriverForm>(key: K, value: DriverForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
  }, [])

  const filtered = useMemo(() => {
    return drivers.filter((d) => {
      if (fStatus !== "all" && d.status !== fStatus) return false
      if (fClass !== "all" && !driverTags(d).includes(fClass)) return false
      if (fCompliance !== "all" && driverCompliance(d) !== fCompliance) return false
      if (search) {
        const q = search.toLowerCase()
        if (!(d.name.toLowerCase().includes(q) || d.empId.toLowerCase().includes(q) || d.phone.toLowerCase().includes(q))) return false
      }
      return true
    })
  }, [drivers, fStatus, fClass, fCompliance, search])

  const filteredCount = filtered.length
  const totalPages = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageStart = (currentPage - 1) * PAGE_SIZE
  const pageItems = filtered.slice(pageStart, pageStart + PAGE_SIZE)

  const hasActiveFilters = search !== "" || fStatus !== "all" || fClass !== "all" || fCompliance !== "all"

  const onSearchChange = useCallback((value: string) => {
    setSearchState(value)
    setPage(1)
  }, [])
  const onStatusFilterChange = useCallback((value: DriverStatus | "all") => {
    setFStatus(value)
    setPage(1)
  }, [])
  const onClassFilterChange = useCallback((value: string) => {
    setFClass(value)
    setPage(1)
  }, [])
  const onComplianceFilterChange = useCallback((value: ComplianceStatus | "all") => {
    setFCompliance(value)
    setPage(1)
  }, [])
  const clearFilters = useCallback(() => {
    setSearchState("")
    setFStatus("all")
    setFClass("all")
    setFCompliance("all")
    setPage(1)
  }, [])

  const selCount = Object.keys(sel).length
  const allSelected = filteredCount > 0 && filtered.every((d) => sel[d.id])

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
      const allCurrentlySelected = filteredCount > 0 && filtered.every((d) => s[d.id])
      const next = { ...s }
      if (allCurrentlySelected) {
        filtered.forEach((d) => delete next[d.id])
      } else {
        filtered.forEach((d) => {
          next[d.id] = true
        })
      }
      return next
    })
  }, [filtered, filteredCount])

  const clearSelection = useCallback(() => setSel({}), [])

  const bulkSetStatus = useCallback(
    (status: DriverStatus, label: string) => {
      setDrivers((ds) => ds.map((d) => (sel[d.id] ? { ...d, status, assignVehicle: "", assignRoute: "" } : d)))
      showToast(`✓ ${selCount} drivers set to ${label}`)
      setSel({})
    },
    [sel, selCount, showToast]
  )
  const bulkExport = useCallback(() => {
    showToast(`⬇ Exporting ${selCount} drivers…`)
  }, [selCount, showToast])

  const exportAll = useCallback(() => {
    showToast(`⬇ Exporting all ${filteredCount} drivers…`)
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
  const openDriver = useCallback((d: Driver) => {
    setDrawerMode("edit")
    setActiveTab("basic")
    setForm(driverToForm(d))
    setDrawerOpen(true)
  }, [])
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  const toggleClass = useCallback((tag: LicenseClass) => {
    setForm((f) => {
      const has = f.classes.includes(tag)
      return { ...f, classes: has ? f.classes.filter((c) => c !== tag) : [...f.classes, tag] }
    })
  }, [])

  const toggleCert = useCallback((key: "hazmatExpiry" | "refrigeratedExpiry" | "oversizedExpiry" | "defensiveExpiry") => {
    setForm((f) => ({ ...f, [key]: f[key] ? "" : CERT_DEFAULT_EXPIRY }))
  }, [])

  const setShiftPref = useCallback((value: ShiftPreference) => setFormField("shiftPref", value), [setFormField])

  const markOnLeave = useCallback(() => {
    setFormField("status", "onleave")
    showToast("Marked On-Leave — removed from matching pool")
  }, [setFormField, showToast])

  const markAvailable = useCallback(() => {
    setFormField("status", "idle")
    showToast("Marked Available")
  }, [setFormField, showToast])

  const deactivateDriver = useCallback(
    (d: Driver) => {
      setDrivers((ds) => ds.map((x) => (x.id === d.id ? { ...x, status: "inactive" as DriverStatus, assignVehicle: "", assignRoute: "" } : x)))
      showToast(`Driver ${d.name} deactivated`)
    },
    [showToast]
  )

  const viewAssignment = useCallback(
    (d: Driver) => {
      showToast(`▸ ${d.assignVehicle} · ${d.assignRoute}`)
    },
    [showToast]
  )

  const errors = useMemo(() => validateForm(form), [form])

  const saveForm = useCallback(() => {
    const errs = validateForm(form)
    if (Object.keys(errs).length > 0) {
      setActiveTab(errs.name || errs.phone ? "basic" : "license")
      showToast("⚠ Please fix the highlighted fields")
      return
    }
    const parts = form.name.trim().split(" ")
    const initials = (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase()
    const record = {
      name: form.name,
      empId: form.empId,
      phone: form.phone,
      status: form.status,
      employmentType: form.employmentType,
      depot: form.depot,
      emergency: form.emergency,
      address: form.address,
      doj: form.doj,
      classes: [...form.classes],
      licenseNo: form.licenseNo,
      authority: form.authority,
      licenseExpiry: form.licenseExpiry,
      hazmatExpiry: form.hazmatExpiry,
      refrigeratedExpiry: form.refrigeratedExpiry,
      oversizedExpiry: form.oversizedExpiry,
      defensiveExpiry: form.defensiveExpiry,
      dutyToday: form.dutyToday,
      dutyWeek: form.dutyWeek,
      weekHrs: form.weekHrs,
      shiftPref: form.shiftPref,
      assignVehicle: form.status === "onduty" ? form.assignVehicle : "",
      assignRoute: form.status === "onduty" ? form.assignRoute : "",
      rating: form.rating,
      initials,
      leave: form.leave,
      trips: form.trips,
      stats: form.stats,
    }
    setDrivers((ds) => {
      if (form.id) {
        return ds.map((d) => (d.id === form.id ? { ...d, ...record } : d))
      }
      const id = `D${ds.length + 1}-${Date.now().toString().slice(-4)}`
      return [...ds, { id, ...record }]
    })
    setDrawerOpen(false)
    showToast(form.id ? `✓ Driver ${form.name} updated` : `✓ Driver ${form.name} added`)
  }, [form, showToast])

  const totalCount = drivers.length
  const complianceRiskCount = useMemo(() => drivers.filter((d) => driverCompliance(d) !== "valid").length, [drivers])
  const dutyRiskCount = useMemo(() => {
    const dayLimit = dutyDayLimit()
    const weekLimit = dutyWeekLimit()
    return drivers.filter((d) => d.dutyToday / dayLimit >= 0.85 || d.dutyWeek / weekLimit >= 0.85).length
  }, [drivers]
  )

  return {
    toast,
    showToast,
    drivers,
    totalCount,
    complianceRiskCount,
    dutyRiskCount,

    search,
    fStatus,
    fClass,
    fCompliance,
    hasActiveFilters,
    onSearchChange,
    onStatusFilterChange,
    onClassFilterChange,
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
    toggleClass,
    toggleCert,
    setShiftPref,
    markOnLeave,
    markAvailable,
    saveForm,
    openAdd,
    openDriver,
    closeDrawer,
    deactivateDriver,
    viewAssignment,
  }
}

export type UseDriverMaster = ReturnType<typeof useDriverMaster>
