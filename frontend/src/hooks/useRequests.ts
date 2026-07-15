import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { useToast } from "@/hooks/useToast"
import { useColumnVisibility, type ColumnDef } from "@/hooks/useColumnVisibility"
import { errorMessage } from "@/services/apiClient"
import { deleteRequest, duplicateRequest, getRequest, getRequests, mapDbRequestToRequest, updateRequest } from "@/services/requestService"
import type { ApiRequestDetail } from "@/services/requestService"
import { matchesRequestFilters, needsManualReview } from "@/lib/request-utils"
import { exportRows } from "@/lib/export-utils"
import type { CsvRow } from "@/lib/csv-export"
import type { BulkMatchResult, InProgFilter, RequestDateFilter, RequestPriority, RequestStatus, RequestTypeFilter, TransportRequest } from "@/types/request"
import type { ExportFormat } from "@/types/common"

const PAGE_SIZE = 15

type BulkStage = "run" | "done"

function requestToCsvRow(r: TransportRequest): CsvRow {
  return {
    ID: r.id,
    Client: r.client,
    Category: r.category,
    Origin: r.origin,
    Destination: r.dest,
    Pickup: r.pickup,
    Priority: r.priority,
    Status: r.status,
    Vehicle: r.vehicle,
    Driver: r.driver,
    Rate: r.rate,
    Recurring: r.recurring,
    Delayed: r.delayed,
  }
}

const COLUMN_STORAGE_KEY = "requests:columns"

export function useRequests() {
  const navigate = useNavigate()
  const { toast, showToast } = useToast()
  const { t } = useTranslation("requests")
  const { t: tc } = useTranslation("common")

  const columns: ColumnDef[] = useMemo(
    () => [
      { key: "client", label: t("Client") },
      { key: "cargo", label: t("Cargo") },
      { key: "route", label: t("Route") },
      { key: "pickup", label: t("Pickup") },
      { key: "priority", label: t("Priority") },
      { key: "status", label: tc("status") },
      { key: "vehicleDriver", label: t("Vehicle / Driver") },
      { key: "rate", label: t("Rate") },
      { key: "age", label: t("Age") },
    ],
    [t, tc]
  )
  const { isVisible: isColumnVisible, toggleColumn, resetColumns } = useColumnVisibility(COLUMN_STORAGE_KEY)

  const [requests, setRequests] = useState<TransportRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadRequests = useCallback(() => {
    setLoading(true)
    setError(null)
    return getRequests()
      .then((rs) => setRequests(rs))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    void loadRequests()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [tab, setTabState] = useState<RequestStatus | "all">("all")
  const [inProg, setInProgState] = useState<InProgFilter>("all")
  const [search, setSearchState] = useState("")
  const [fPriority, setFPriorityState] = useState<RequestPriority | "">("")
  const [fCategory, setFCategoryState] = useState<TransportRequest["category"] | "">("")
  const [fDate, setFDateState] = useState<RequestDateFilter>("")
  const [fType, setFTypeState] = useState<RequestTypeFilter>("")
  const [sel, setSel] = useState<Record<string, boolean>>({})
  const [page, setPage] = useState(1)
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null)
  const [requestDetail, setRequestDetail] = useState<ApiRequestDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const [bulkModalOpen, setBulkModalOpen] = useState(false)
  const [bulkStage, setBulkStage] = useState<BulkStage>("run")
  const [bulkResults, setBulkResults] = useState<BulkMatchResult[]>([])
  const [bulkN, setBulkN] = useState(0)

  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // The row-click detail panel shows the full record (contact, cargo, delivery, budget, etc.) —
  // richer than the list row's TransportRequest shape — so it's fetched on demand per open.
  useEffect(() => {
    if (!selectedRequestId) {
      setRequestDetail(null)
      return
    }
    let alive = true
    setDetailLoading(true)
    getRequest(selectedRequestId)
      .then((d) => {
        if (!alive) return
        setRequestDetail(d)
        setDetailLoading(false)
      })
      .catch((err) => {
        if (!alive) return
        showToast(errorMessage(err))
        setDetailLoading(false)
      })
    return () => {
      alive = false
    }
  }, [selectedRequestId, showToast])

  const resetPage = () => setPage(1)

  const setTab = useCallback((k: RequestStatus | "all") => {
    setTabState(k)
    setInProgState("all")
    resetPage()
  }, [])
  const setInProg = useCallback((k: InProgFilter) => {
    setInProgState(k)
    resetPage()
  }, [])
  const onSearchChange = useCallback((v: string) => {
    setSearchState(v)
    resetPage()
  }, [])
  const onFPriority = useCallback((v: RequestPriority | "") => {
    setFPriorityState(v)
    resetPage()
  }, [])
  const onFCategory = useCallback((v: TransportRequest["category"] | "") => {
    setFCategoryState(v)
    resetPage()
  }, [])
  const onFDate = useCallback((v: RequestDateFilter) => {
    setFDateState(v)
    resetPage()
  }, [])
  const onFType = useCallback((v: RequestTypeFilter) => {
    setFTypeState(v)
    resetPage()
  }, [])
  const hasActiveFilters = !!(fPriority || fCategory || fDate || fType || search)
  const clearFilters = useCallback(() => {
    setFPriorityState("")
    setFCategoryState("")
    setFDateState("")
    setFTypeState("")
    setSearchState("")
    resetPage()
  }, [])

  const total = requests.length
  const pendingCount = useMemo(() => requests.filter((r) => r.status === "pending").length, [requests])
  const statusCounts = useMemo(() => {
    const counts: Record<RequestStatus, number> = { draft: 0, pending: 0, scheduled: 0, inprogress: 0, completed: 0, cancelled: 0 }
    for (const r of requests) counts[r.status]++
    return counts
  }, [requests])

  const filtered = useMemo(
    () => requests.filter((r) => matchesRequestFilters(r, { tab, inProg, fPriority, fCategory, fDate, fType, search })),
    [requests, tab, inProg, fPriority, fCategory, fDate, fType, search]
  )
  const filteredTotal = filtered.length
  const totalPages = Math.max(1, Math.ceil(filteredTotal / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageStart = (currentPage - 1) * PAGE_SIZE
  const pageItems = filtered.slice(pageStart, pageStart + PAGE_SIZE)

  const visibleIds = useMemo(() => pageItems.map((r) => r.id), [pageItems])
  const selectedIds = useMemo(() => Object.keys(sel).filter((k) => sel[k]), [sel])
  const selectedCount = selectedIds.length
  const allSelected = visibleIds.length > 0 && visibleIds.every((id) => sel[id])
  const someSelected = !allSelected && visibleIds.some((id) => sel[id])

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
      const next = { ...s }
      const currentlyAllSelected = visibleIds.length > 0 && visibleIds.every((id) => s[id])
      if (currentlyAllSelected) visibleIds.forEach((id) => delete next[id])
      else visibleIds.forEach((id) => (next[id] = true))
      return next
    })
  }, [visibleIds])
  const clearSelection = useCallback(() => setSel({}), [])

  const cancelRequest = useCallback(
    async (id: string) => {
      const target = requests.find((r) => r.id === id)
      if (!target || (target.status !== "draft" && target.status !== "pending")) {
        showToast(t("⚠ Only draft or pending requests can be cancelled"))
        return
      }
      try {
        const updated = await updateRequest(id, { status: "cancelled" })
        setRequests((rs) => rs.map((r) => (r.id === id ? mapDbRequestToRequest(updated) : r)))
        setSel((s) => {
          if (!s[id]) return s
          const next = { ...s }
          delete next[id]
          return next
        })
        showToast(t("✖ {{id}} cancelled", { id }))
      } catch (err) {
        showToast(errorMessage(err))
      }
    },
    [requests, showToast, t]
  )

  const bulkCancel = useCallback(async () => {
    const ids = selectedIds
    const eligible = ids.filter((id) => {
      const r = requests.find((x) => x.id === id)
      return r && (r.status === "draft" || r.status === "pending")
    })
    const skipped = ids.length - eligible.length
    if (eligible.length === 0) {
      showToast(t("⚠ Only draft or pending requests can be cancelled"))
      return
    }

    const results = await Promise.allSettled(eligible.map((id) => updateRequest(id, { status: "cancelled" })))
    const succeeded = results.filter((r) => r.status === "fulfilled").map((r) => (r as PromiseFulfilledResult<Awaited<ReturnType<typeof updateRequest>>>).value)
    const byId = new Map(succeeded.map((r) => [r.id, r]))
    setRequests((rs) => rs.map((r) => (byId.has(r.id) ? mapDbRequestToRequest(byId.get(r.id)!) : r)))
    setSel({})
    showToast(
      skipped > 0
        ? t("✖ {{count}} requests cancelled — {{skipped}} skipped (not draft/pending)", { count: succeeded.length, skipped })
        : t("✖ {{count}} requests cancelled", { count: succeeded.length })
    )
  }, [selectedIds, requests, showToast, t])

  const bulkExport = useCallback(
    (format: ExportFormat) => {
      const rows = requests.filter((r) => sel[r.id]).map(requestToCsvRow)
      exportRows("requests", format, rows)
      showToast(t("⬇ Exported {{count}} requests", { count: selectedCount }))
    },
    [requests, sel, selectedCount, showToast, t]
  )
  const onExport = useCallback(
    (format: ExportFormat) => {
      exportRows("requests", format, filtered.map(requestToCsvRow))
      showToast(t("⬇ Exported {{count}} requests", { count: filteredTotal }))
    },
    [filtered, filteredTotal, showToast, t]
  )

  const runBulkMatch = useCallback(() => {
    const ids = selectedIds
    const chosen = requests.filter((r) => ids.includes(r.id))
    setBulkModalOpen(true)
    setBulkStage("run")
    setBulkN(chosen.length)
    const matchTimer = setTimeout(() => {
      const results: BulkMatchResult[] = chosen.map((r, i) => ({ id: r.id, client: r.client, ok: !needsManualReview(r, i) }))
      setBulkStage("done")
      setBulkResults(results)
    }, 1900)
    timers.current.push(matchTimer)
  }, [requests, selectedIds])

  const closeBulkModal = useCallback(() => {
    setBulkModalOpen(false)
    setBulkStage("run")
    setBulkResults([])
    setSel({})
  }, [])
  const onBulkModalBackdrop = useCallback(() => {
    if (bulkStage === "done") {
      setBulkModalOpen(false)
      setBulkStage("run")
      setBulkResults([])
    }
  }, [bulkStage])
  const onReviewNeedsManual = useCallback(() => {
    setBulkModalOpen(false)
    setBulkStage("run")
    setBulkResults([])
    setSel({})
    showToast(t("▸ Opening manual review queue…"))
  }, [showToast, t])

  const prevPage = useCallback(() => setPage((p) => Math.max(1, p - 1)), [])
  const nextPage = useCallback(() => setPage((p) => Math.min(totalPages, p + 1)), [totalPages])
  const goToPage = useCallback((p: number) => setPage(p), [])

  const onFindMatch = useCallback(
    (id: string) => {
      navigate(`/match/${id}`)
    },
    [navigate]
  )
  const onEdit = useCallback(
    (id: string) => {
      navigate(`/requests/${id}/edit`)
    },
    [navigate]
  )
  const onDuplicate = useCallback(
    async (id: string) => {
      try {
        const created = await duplicateRequest(id)
        setRequests((rs) => [mapDbRequestToRequest(created), ...rs])
        showToast(t("⧉ Duplicated as {{id}} (draft)", { id: created.id }))
      } catch (err) {
        showToast(errorMessage(err))
      }
    },
    [showToast, t]
  )
  const onDelete = useCallback(
    async (id: string) => {
      const target = requests.find((r) => r.id === id)
      if (!target || (target.status !== "draft" && target.status !== "pending")) {
        showToast(t("⚠ Only draft or pending requests can be deleted"))
        return
      }
      try {
        await deleteRequest(id)
        setRequests((rs) => rs.filter((r) => r.id !== id))
        setSel((s) => {
          if (!s[id]) return s
          const next = { ...s }
          delete next[id]
          return next
        })
        setSelectedRequestId((cur) => (cur === id ? null : cur))
        showToast(t("🗑 {{id}} deleted", { id }))
      } catch (err) {
        showToast(errorMessage(err))
      }
    },
    [requests, showToast, t]
  )
  const onRowClick = useCallback((r: TransportRequest) => {
    setSelectedRequestId(r.id)
  }, [])
  const closeRequestDetail = useCallback(() => setSelectedRequestId(null), [])
  const onVehicleClick = useCallback(
    (r: TransportRequest) => {
      showToast(t("▸ Opening {{vehicle}} on Gantt…", { vehicle: r.vehicle }))
    },
    [showToast, t]
  )

  const selectedRequest = useMemo(() => requests.find((r) => r.id === selectedRequestId) ?? null, [requests, selectedRequestId])

  return {
    toast,
    showToast,
    loading,
    error,
    reload: loadRequests,

    total,
    pendingCount,
    statusCounts,

    tab,
    setTab,
    inProg,
    setInProg,

    search,
    onSearchChange,
    fPriority,
    onFPriority,
    fCategory,
    onFCategory,
    fDate,
    onFDate,
    fType,
    onFType,
    hasActiveFilters,
    clearFilters,

    pageItems,
    filteredTotal,
    currentPage,
    totalPages,
    pageSize: PAGE_SIZE,
    prevPage,
    nextPage,
    goToPage,

    sel,
    selectedIds,
    selectedCount,
    allSelected,
    someSelected,
    toggleSelect,
    toggleSelectAll,
    clearSelection,

    cancelRequest,
    bulkCancel,
    bulkExport,
    onExport,

    bulkModalOpen,
    bulkStage,
    bulkResults,
    bulkN,
    runBulkMatch,
    closeBulkModal,
    onBulkModalBackdrop,
    onReviewNeedsManual,

    onFindMatch,
    onEdit,
    onDuplicate,
    onDelete,
    onRowClick,
    onVehicleClick,

    selectedRequest,
    requestDetail,
    detailLoading,
    closeRequestDetail,

    columns,
    isColumnVisible,
    toggleColumn,
    resetColumns,
  }
}

export type UseRequests = ReturnType<typeof useRequests>
