import { useCallback, useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { useToast } from "@/hooks/useToast"
import { useClientForm } from "@/hooks/useClientForm"
import { useColumnVisibility, type ColumnDef } from "@/hooks/useColumnVisibility"
import { errorMessage } from "@/services/apiClient"
import { deleteClient as deleteClientApi, getClients, setClientStatus } from "@/services/clientService"
import { getRequests } from "@/services/requestService"
import { computeClientStats } from "@/lib/client-utils"
import type { CsvRow } from "@/lib/csv-export"
import { exportRows } from "@/lib/export-utils"
import type { Client, ClientDrawerTab, ClientStatus, ClientType } from "@/types/client"
import type { ExportFormat } from "@/types/common"
import type { TransportRequest } from "@/types/request"

function clientToCsvRow(c: Client): CsvRow {
  return {
    "Company Name": c.companyName,
    "Client Type": c.clientType,
    Status: c.status,
    "Primary Contact Name": c.primaryContact.name,
    "Primary Contact Phone": c.primaryContact.phone,
    "Primary Contact Email": c.primaryContact.email,
    "Billing Address": c.billingAddress,
    GSTIN: c.gstin,
    "Has Contract": !!c.contract,
    "Contract Start": c.contract?.contractStartDate ?? "",
    "Contract End": c.contract?.contractEndDate ?? "",
    Notes: c.notes,
  }
}

const PAGE_SIZE = 15
const COLUMN_STORAGE_KEY = "clients:columns"

export function useClientMaster() {
  const { t } = useTranslation("clients")
  const { t: tc } = useTranslation("common")
  const { toast, showToast } = useToast()

  const columns: ColumnDef[] = useMemo(
    () => [
      { key: "type", label: t("Type") },
      { key: "primaryContact", label: t("Primary Contact") },
      { key: "totalRequests", label: t("Total Requests") },
      { key: "lastRequest", label: t("Last Request") },
      { key: "status", label: tc("status") },
    ],
    [t, tc]
  )
  const { isVisible: isColumnVisible, toggleColumn, resetColumns } = useColumnVisibility(COLUMN_STORAGE_KEY)

  const [clients, setClients] = useState<Client[]>([])
  const [requests, setRequests] = useState<TransportRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadClients = useCallback(() => {
    setLoading(true)
    setError(null)
    return getClients()
      .then((cs) => setClients(cs))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  // Best-effort — request stats are a nice-to-have on this page, so a failure here
  // shouldn't surface as a page-level error or block the client list from loading.
  const loadRequests = useCallback(() => {
    return getRequests()
      .then((rs) => setRequests(rs))
      .catch(() => {})
  }, [])

  const reload = useCallback(() => {
    return Promise.all([loadClients(), loadRequests()])
  }, [loadClients, loadRequests])

  useEffect(() => {
    void reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [search, setSearchState] = useState("")
  const [fType, setFType] = useState<ClientType | "all">("all")
  const [fStatus, setFStatus] = useState<ClientStatus | "all">("all")
  const [sel, setSel] = useState<Record<string, boolean>>({})
  const [page, setPage] = useState(1)

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<ClientDrawerTab>("basic")
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [viewClient, setViewClient] = useState<Client | null>(null)

  const cf = useClientForm(selectedClient ?? undefined)

  const statsById = useMemo(() => {
    const map = new Map<string, ReturnType<typeof computeClientStats>>()
    clients.forEach((c) => map.set(c.id, computeClientStats(c, requests)))
    return map
  }, [clients, requests])

  const filtered = useMemo(() => {
    return clients.filter((c) => {
      if (fType !== "all" && c.clientType !== fType) return false
      if (fStatus !== "all" && c.status !== fStatus) return false
      if (search) {
        const q = search.toLowerCase()
        if (!c.companyName.toLowerCase().includes(q) && !c.primaryContact.name.toLowerCase().includes(q) && !c.primaryContact.phone.includes(q)) {
          return false
        }
      }
      return true
    })
  }, [clients, fType, fStatus, search])

  const filteredCount = filtered.length
  const totalPages = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageStart = (currentPage - 1) * PAGE_SIZE
  const pageItems = filtered.slice(pageStart, pageStart + PAGE_SIZE)

  const hasActiveFilters = search !== "" || fType !== "all" || fStatus !== "all"

  const onSearchChange = useCallback((value: string) => {
    setSearchState(value)
    setPage(1)
  }, [])
  const onTypeFilterChange = useCallback((value: ClientType | "all") => {
    setFType(value)
    setPage(1)
  }, [])
  const onStatusFilterChange = useCallback((value: ClientStatus | "all") => {
    setFStatus(value)
    setPage(1)
  }, [])
  const clearFilters = useCallback(() => {
    setSearchState("")
    setFType("all")
    setFStatus("all")
    setPage(1)
  }, [])

  const prevPage = useCallback(() => setPage((p) => Math.max(1, p - 1)), [])
  const nextPage = useCallback(() => setPage((p) => Math.min(totalPages, p + 1)), [totalPages])
  const goToPage = useCallback((p: number) => setPage(p), [])

  const selCount = Object.keys(sel).length
  const allSelected = filteredCount > 0 && filtered.every((c) => sel[c.id])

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
      const allCurrentlySelected = filteredCount > 0 && filtered.every((c) => s[c.id])
      const next = { ...s }
      if (allCurrentlySelected) {
        filtered.forEach((c) => delete next[c.id])
      } else {
        filtered.forEach((c) => {
          next[c.id] = true
        })
      }
      return next
    })
  }, [filtered, filteredCount])

  const clearSelection = useCallback(() => setSel({}), [])

  const openClient = useCallback(
    (c: Client) => {
      setSelectedClient(c)
      cf.resetForm(c)
      setActiveTab("basic")
      setDrawerOpen(true)
    },
    [cf]
  )
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  const openClientView = useCallback((c: Client) => setViewClient(c), [])
  const closeClientView = useCallback(() => setViewClient(null), [])

  const saveDrawer = useCallback(async () => {
    try {
      const saved = await cf.submit()
      if (!saved) {
        showToast(t("⚠ Please fix the highlighted fields"))
        return
      }
      setClients((cs) => cs.map((c) => (c.id === saved.id ? saved : c)))
      setSelectedClient(saved)
      setDrawerOpen(false)
      showToast(t("✓ {{name}} updated", { name: saved.companyName }))
    } catch (err) {
      showToast(errorMessage(err))
    }
  }, [cf, showToast, t])

  const toggleActive = useCallback(
    async (c: Client) => {
      const next: ClientStatus = c.status === "inactive" ? "active" : "inactive"
      try {
        const updated = await setClientStatus(c.id, next)
        setClients((cs) => cs.map((x) => (x.id === updated.id ? updated : x)))
        setViewClient((prev) => (prev?.id === updated.id ? updated : prev))
        showToast(next === "inactive" ? t("{{name}} deactivated", { name: c.companyName }) : t("{{name}} reactivated", { name: c.companyName }))
      } catch (err) {
        showToast(errorMessage(err))
      }
    },
    [showToast, t]
  )

  const deleteClient = useCallback(
    async (c: Client) => {
      try {
        await deleteClientApi(c.id)
        setClients((cs) => cs.filter((x) => x.id !== c.id))
        showToast(t("✖ {{name}} deleted", { name: c.companyName }))
        return true
      } catch (err) {
        showToast(errorMessage(err))
        return false
      }
    },
    [showToast, t]
  )

  /** Uses allSettled rather than all — a guard rejecting one client must not hide the others'
   *  already-applied backend updates behind a single thrown error. Clients that failed stay
   *  selected so the user can see which ones need attention. */
  const bulkSetStatus = useCallback(
    async (status: ClientStatus, label: string) => {
      const ids = Object.keys(sel)
      const results = await Promise.allSettled(ids.map((id) => setClientStatus(id, status)))
      const succeeded = results.filter((r): r is PromiseFulfilledResult<Client> => r.status === "fulfilled").map((r) => r.value)
      const failed = results.filter((r): r is PromiseRejectedResult => r.status === "rejected")

      const byId = new Map(succeeded.map((c) => [c.id, c]))
      setClients((cs) => cs.map((c) => byId.get(c.id) ?? c))
      setSel((s) => {
        const next = { ...s }
        for (const c of succeeded) delete next[c.id]
        return next
      })

      if (failed.length === 0) {
        showToast(t("✓ {{count}} clients set to {{label}}", { count: succeeded.length, label }))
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
      exportRows("clients", format, clients.filter((c) => sel[c.id]).map(clientToCsvRow))
      showToast(t("⬇ Exported {{count}} clients", { count: selCount }))
    },
    [clients, sel, selCount, showToast, t]
  )

  const openAddModal = useCallback(() => setAddModalOpen(true), [])
  const closeAddModal = useCallback(() => setAddModalOpen(false), [])
  const onClientCreated = useCallback(
    (c: Client) => {
      setClients((cs) => [c, ...cs])
      setAddModalOpen(false)
      showToast(t("✓ {{name}} added to Client Master", { name: c.companyName }))
    },
    [showToast, t]
  )

  const exportAll = useCallback(
    (format: ExportFormat) => {
      exportRows("clients", format, filtered.map(clientToCsvRow))
      showToast(t("⬇ Exported all {{count}} clients", { count: filteredCount }))
    },
    [filtered, filteredCount, showToast, t]
  )

  const totalCount = clients.length
  const activeCount = useMemo(() => clients.filter((c) => c.status === "active").length, [clients])

  return {
    toast,
    showToast,
    loading,
    error,
    reload,

    requests,
    totalCount,
    activeCount,

    search,
    fType,
    fStatus,
    hasActiveFilters,
    onSearchChange,
    onTypeFilterChange,
    onStatusFilterChange,
    clearFilters,

    filteredCount,
    pageItems,
    currentPage,
    totalPages,
    pageSize: PAGE_SIZE,
    prevPage,
    nextPage,
    goToPage,
    statsById,

    sel,
    selCount,
    allSelected,
    toggleSelect,
    toggleSelectAll,
    clearSelection,
    bulkSetStatus,
    bulkExport,

    drawerOpen,
    activeTab,
    setActiveTab,
    selectedClient,
    cf,
    openClient,
    closeDrawer,
    saveDrawer,
    toggleActive,
    deleteClient,

    addModalOpen,
    openAddModal,
    closeAddModal,
    onClientCreated,

    viewClient,
    openClientView,
    closeClientView,

    exportAll,

    columns,
    isColumnVisible,
    toggleColumn,
    resetColumns,
  }
}

export type UseClientMaster = ReturnType<typeof useClientMaster>
