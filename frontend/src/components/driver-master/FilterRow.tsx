import { ChevronDown, LayoutGrid, List, Search } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { ColumnPicker } from "@/components/shell/ColumnPicker"
import type { ColumnDef } from "@/hooks/useColumnVisibility"
import type { ComplianceStatus, DriverStatus, DriverViewMode } from "@/types/driver"

interface FilterRowProps {
  search: string
  onSearchChange: (value: string) => void
  fStatus: DriverStatus | "all"
  onStatusFilterChange: (value: DriverStatus | "all") => void
  fClass: string
  onClassFilterChange: (value: string) => void
  fCompliance: ComplianceStatus | "all"
  onComplianceFilterChange: (value: ComplianceStatus | "all") => void
  hasActiveFilters: boolean
  onClearFilters: () => void
  view: DriverViewMode
  onViewChange: (view: DriverViewMode) => void
  columns: ColumnDef[]
  isColumnVisible: (key: string) => boolean
  onToggleColumn: (key: string) => void
  onResetColumns: () => void
}

function FilterSelect<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string }[]
}) {
  return (
    <div className="relative inline-flex flex-[1_1_45%] sm:flex-none">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="w-full appearance-none rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] py-2.5 pr-[34px] pl-[13px] text-[13px] font-semibold text-[var(--text-body)] sm:w-auto"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-[var(--text-subtle)]"
        strokeWidth={2.2}
      />
    </div>
  )
}

export function FilterRow({
  search,
  onSearchChange,
  fStatus,
  onStatusFilterChange,
  fClass,
  onClassFilterChange,
  fCompliance,
  onComplianceFilterChange,
  hasActiveFilters,
  onClearFilters,
  view,
  onViewChange,
  columns,
  isColumnVisible,
  onToggleColumn,
  onResetColumns,
}: FilterRowProps) {
  const { t } = useTranslation("drivers")
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="flex min-w-[160px] flex-[1_1_100%] items-center gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2.5 min-[900px]:hidden">
        <Search className="size-4 flex-shrink-0 text-[var(--text-subtle)]" strokeWidth={2} />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t("Search driver…")}
          className="w-full border-none bg-transparent text-[13.5px] outline-none"
        />
      </div>

      <FilterSelect
        value={fStatus}
        onChange={onStatusFilterChange}
        options={[
          { value: "all", label: t("All Statuses") },
          { value: "idle", label: t("Idle") },
          { value: "onduty", label: t("On-Duty") },
          { value: "onleave", label: t("On-Leave") },
          { value: "inactive", label: t("Inactive") },
        ]}
      />
      <FilterSelect
        value={fClass}
        onChange={onClassFilterChange}
        options={[
          { value: "all", label: t("All License Classes") },
          { value: "LMV", label: t("LMV") },
          { value: "HMV", label: t("HMV") },
          { value: "Hazmat", label: t("Hazmat-certified") },
          { value: "Refrigerated", label: t("Refrigerated-trained") },
        ]}
      />
      <FilterSelect
        value={fCompliance}
        onChange={onComplianceFilterChange}
        options={[
          { value: "all", label: t("All Compliance") },
          { value: "valid", label: t("Valid") },
          { value: "soon", label: t("Expiring Soon") },
          { value: "expired", label: t("Expired") },
        ]}
      />

      {hasActiveFilters && (
        <button
          onClick={onClearFilters}
          className="border-none bg-transparent px-1 py-1.5 text-[13px] font-semibold text-[var(--status-blue-dot)]"
        >
          {t("Clear")}
        </button>
      )}

      <div className="flex-1" />

      {view === "table" && <ColumnPicker columns={columns} isVisible={isColumnVisible} onToggle={onToggleColumn} onReset={onResetColumns} />}

      <div className="inline-flex gap-0.5 rounded-[9px] bg-[var(--border-subtle)] p-[3px]">
        <button
          onClick={() => onViewChange("table")}
          title={t("Table view")}
          className={cn(
            "flex h-[30px] w-[34px] items-center justify-center rounded-[7px]",
            view === "table" ? "bg-[var(--surface-card)] text-[var(--text-heading)] shadow-[0_1px_2px_rgba(16,24,40,.1)]" : "bg-transparent text-[var(--text-subtle)]"
          )}
        >
          <List className="size-4" strokeWidth={1.9} />
        </button>
        <button
          onClick={() => onViewChange("grid")}
          title={t("Card view")}
          className={cn(
            "flex h-[30px] w-[34px] items-center justify-center rounded-[7px]",
            view === "grid" ? "bg-[var(--surface-card)] text-[var(--text-heading)] shadow-[0_1px_2px_rgba(16,24,40,.1)]" : "bg-transparent text-[var(--text-subtle)]"
          )}
        >
          <LayoutGrid className="size-4" strokeWidth={1.9} />
        </button>
      </div>
    </div>
  )
}
