import { useCallback, useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { useToast } from "@/hooks/useToast"
import { useColumnVisibility, type ColumnDef } from "@/hooks/useColumnVisibility"
import { errorMessage } from "@/services/apiClient"
import { createDriver, deleteDriver as deleteDriverApi, getDrivers, inviteDriverPortalAccess, setDriverStatus, updateDriver } from "@/services/driverService"
import type { InviteUserResult } from "@/services/userService"
import { driverCompliance, driverTags, dutyDayLimit, dutyWeekLimit } from "@/lib/driver-utils"
import type { CsvRow } from "@/lib/csv-export"
import { exportRows } from "@/lib/export-utils"
import type { ExportFormat } from "@/types/common"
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

const PAGE_SIZE = 15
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
    portalAccount: null,
  }
}

function driverToForm(d: Driver): DriverForm {
  return { ...d, classes: [...d.classes], leave: [...d.leave], trips: [...d.trips], weekHrs: [...d.weekHrs] }
}

function driverToCsvRow(d: Driver): CsvRow {
  return {
    "Employee ID": d.empId,
    Name: d.name,
    Phone: d.phone,
    Status: d.status,
    "Employment Type": d.employmentType,
    "Base Depot": d.depot,
    "License Classes": d.classes.join("; "),
    "License No.": d.licenseNo,
    "License Expiry": d.licenseExpiry,
    Rating: d.rating,
    "Duty Today (hrs)": d.dutyToday,
    "Duty This Week (hrs)": d.dutyWeek,
    "Assigned Vehicle": d.assignVehicle,
    "Assigned Route": d.assignRoute,
  }
}

export interface FormErrors {
  name?: string
  empId?: string
  phone?: string
  depot?: string
  licenseExpiry?: string
  classes?: string
}

function validateForm(f: DriverForm, t: (key: string) => string): FormErrors {
  const e: FormErrors = {}
  if (!f.name.trim()) e.name = t("Driver name is required")
  if (!f.empId.trim()) e.empId = t("Employee ID is required")
  if (!f.phone.trim()) e.phone = t("Phone number is required")
  if (!f.depot.trim()) e.depot = t("Base depot is required")
  if (!f.licenseExpiry) e.licenseExpiry = t("License expiry is required")
  if (!f.classes.length) e.classes = t("Select at least one license class")
  return e
}

const COLUMN_STORAGE_KEY = "drivers:columns"

export function useDriverMaster() {
  const { t } = useTranslation("drivers")
  const { t: tc } = useTranslation("common")
  const { toast, showToast } = useToast()

  const columns: ColumnDef[] = useMemo(
    () => [
      { key: "phone", label: tc("phone") },
      { key: "status", label: tc("status") },
      { key: "licenseClass", label: t("License Class") },
      { key: "licenseExpiry", label: t("License Expiry") },
      { key: "dutyHours", label: t("Duty Hours") },
      { key: "currentAssignment", label: t("Current Assignment") },
      { key: "baseDepot", label: t("Base Depot") },
      { key: "rating", label: t("Rating") },
    ],
    [t, tc]
  )
  const { isVisible: isColumnVisible, toggleColumn, resetColumns } = useColumnVisibility(COLUMN_STORAGE_KEY)

  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const loadDrivers = useCallback(() => {
    setLoading(true)
    setError(null)
    return getDrivers()
      .then((ds) => setDrivers(ds))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    void loadDrivers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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
  const [viewDriver, setViewDriver] = useState<Driver | null>(null)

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

  /** Uses allSettled rather than all — a guard rejecting one driver (e.g. an active trip) must
   *  not hide the others' already-applied backend updates behind a single thrown error. Drivers
   *  that failed stay selected so the user can see which ones need attention. */
  const bulkSetStatus = useCallback(
    async (status: DriverStatus, label: string) => {
      const ids = Object.keys(sel)
      const results = await Promise.allSettled(ids.map((id) => setDriverStatus(id, status)))
      const succeeded = results.filter((r): r is PromiseFulfilledResult<Driver> => r.status === "fulfilled").map((r) => r.value)
      const failed = results.filter((r): r is PromiseRejectedResult => r.status === "rejected")

      const byId = new Map(succeeded.map((d) => [d.id, d]))
      setDrivers((ds) => ds.map((d) => byId.get(d.id) ?? d))
      setSel((s) => {
        const next = { ...s }
        for (const d of succeeded) delete next[d.id]
        return next
      })

      if (failed.length === 0) {
        showToast(t("✓ {{count}} drivers set to {{label}}", { count: succeeded.length, label }))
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
      exportRows("drivers", format, drivers.filter((d) => sel[d.id]).map(driverToCsvRow))
      showToast(t("⬇ Exported {{count}} drivers", { count: selCount }))
    },
    [drivers, sel, selCount, showToast, t]
  )

  const exportAll = useCallback(
    (format: ExportFormat) => {
      exportRows("drivers", format, filtered.map(driverToCsvRow))
      showToast(t("⬇ Exported all {{count}} drivers", { count: filteredCount }))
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
  const openDriver = useCallback((d: Driver) => {
    setDrawerMode("edit")
    setActiveTab("basic")
    setForm(driverToForm(d))
    setDrawerOpen(true)
  }, [])
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  const openDriverView = useCallback((d: Driver) => setViewDriver(d), [])
  const closeDriverView = useCallback(() => setViewDriver(null), [])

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
    showToast(t("Marked On-Leave — removed from matching pool"))
  }, [setFormField, showToast, t])

  const markAvailable = useCallback(() => {
    setFormField("status", "idle")
    showToast(t("Marked Available"))
  }, [setFormField, showToast, t])

  const toggleDriverActive = useCallback(
    async (d: Driver) => {
      const next: DriverStatus = d.status === "inactive" ? "idle" : "inactive"
      try {
        const updated = await setDriverStatus(d.id, next)
        setDrivers((ds) => ds.map((x) => (x.id === d.id ? updated : x)))
        setViewDriver((prev) => (prev?.id === d.id ? updated : prev))
        showToast(
          next === "inactive"
            ? t("Driver {{name}} deactivated", { name: d.name })
            : t("Driver {{name}} reactivated", { name: d.name })
        )
      } catch (err) {
        showToast(errorMessage(err))
      }
    },
    [showToast, t]
  )

  const deleteDriver = useCallback(
    async (id: string, name: string) => {
      try {
        await deleteDriverApi(id)
        setDrivers((ds) => ds.filter((x) => x.id !== id))
        showToast(t("✖ {{name}} deleted", { name }))
        return true
      } catch (err) {
        showToast(errorMessage(err))
        return false
      }
    },
    [showToast, t]
  )

  const [portalInviteOpen, setPortalInviteOpen] = useState(false)
  const [portalInviteEmail, setPortalInviteEmail] = useState("")
  const [portalInviteResult, setPortalInviteResult] = useState<InviteUserResult | null>(null)
  const [portalInviting, setPortalInviting] = useState(false)

  // Populates `form` from the driver being invited rather than requiring the edit drawer to
  // already be open — the invite trigger lives on the read-only view screen, and submitPortalInvite
  // reads form.id/form.name to build the request.
  const openPortalInvite = useCallback((d: Driver) => {
    setForm(driverToForm(d))
    setPortalInviteEmail("")
    setPortalInviteResult(null)
    setPortalInviteOpen(true)
  }, [])
  const closePortalInvite = useCallback(() => setPortalInviteOpen(false), [])

  const submitPortalInvite = useCallback(async () => {
    if (!form.id || !portalInviteEmail.trim()) return
    setPortalInviting(true)
    try {
      const result = await inviteDriverPortalAccess({ ...form, id: form.id }, portalInviteEmail.trim())
      setPortalInviteResult(result)
      const portalAccount = { email: result.user.email, status: result.user.status as "invited" }
      setFormField("portalAccount", portalAccount)
      setDrivers((ds) => ds.map((d) => (d.id === form.id ? { ...d, portalAccount } : d)))
      setViewDriver((prev) => (prev?.id === form.id ? { ...prev, portalAccount } : prev))
      showToast(t("✓ Invite created for {{email}}", { email: result.user.email }))
    } catch (err) {
      showToast(errorMessage(err))
    } finally {
      setPortalInviting(false)
    }
  }, [form, portalInviteEmail, setFormField, showToast, t])

  const viewAssignment = useCallback(
    (d: Driver) => {
      showToast(`▸ ${d.assignVehicle} · ${d.assignRoute}`)
    },
    [showToast]
  )

  const errors = useMemo(() => validateForm(form, t), [form, t])

  const saveForm = useCallback(async () => {
    const errs = validateForm(form, t)
    if (Object.keys(errs).length > 0) {
      setActiveTab(errs.name || errs.empId || errs.phone || errs.depot ? "basic" : "license")
      showToast(t("⚠ Please fix the highlighted fields"))
      return
    }
    setSubmitting(true)
    try {
      const saved = form.id ? await updateDriver(form.id, form) : await createDriver(form)
      setDrivers((ds) => (form.id ? ds.map((d) => (d.id === saved.id ? saved : d)) : [saved, ...ds]))
      setDrawerOpen(false)
      showToast(form.id ? t("✓ Driver {{name}} updated", { name: saved.name }) : t("✓ Driver {{name}} added", { name: saved.name }))
    } catch (err) {
      showToast(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }, [form, showToast, t])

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
    loading,
    error,
    reload: loadDrivers,
    submitting,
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
    toggleDriverActive,
    deleteDriver,
    viewAssignment,

    viewDriver,
    openDriverView,
    closeDriverView,

    portalInviteOpen,
    portalInviteEmail,
    setPortalInviteEmail,
    portalInviteResult,
    portalInviting,
    openPortalInvite,
    closePortalInvite,
    submitPortalInvite,

    columns,
    isColumnVisible,
    toggleColumn,
    resetColumns,
  }
}

export type UseDriverMaster = ReturnType<typeof useDriverMaster>
