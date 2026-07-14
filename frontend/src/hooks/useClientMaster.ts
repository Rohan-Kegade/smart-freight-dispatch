import { useCallback, useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { useToast } from "@/hooks/useToast"
import { useClientForm } from "@/hooks/useClientForm"
import { useColumnVisibility, type ColumnDef } from "@/hooks/useColumnVisibility"
import { errorMessage } from "@/services/apiClient"
import { deleteClient as deleteClientApi, getClients, setClientStatus } from "@/services/clientService"
import { computeClientStats } from "@/lib/client-utils"
import { initialRequests } from "@/lib/mock-data/requests"
import type { CsvRow } from "@/lib/csv-export"
import { exportRows } from "@/lib/export-utils"
import type { Client, ClientDrawerTab, ClientStatus, ClientType } from "@/types/client"
import type { ExportFormat } from "@/types/common"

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
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    getClients()
      .then((cs) => {
        if (!alive) return
        setClients(cs)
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

  const [search, setSearchState] = useState("")
  const [fType, setFType] = useState<ClientType | "all">("all")
  const [fStatus, setFStatus] = useState<ClientStatus | "all">("all")
  const [page, setPage] = useState(1)

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<ClientDrawerTab>("basic")
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [viewClient, setViewClient] = useState<Client | null>(null)

  const cf = useClientForm(selectedClient ?? undefined)

  const statsById = useMemo(() => {
    const map = new Map<string, ReturnType<typeof computeClientStats>>()
    clients.forEach((c) => map.set(c.id, computeClientStats(c, initialRequests)))
    return map
  }, [clients])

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
