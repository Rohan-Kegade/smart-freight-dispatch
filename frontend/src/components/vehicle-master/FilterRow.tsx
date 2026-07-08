import { ChevronDown, LayoutGrid, List, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { typeOptions } from "@/lib/mock-data/vehicles"
import type { ComplianceStatus, VehicleStatus, VehicleType, ViewMode } from "@/types/vehicle"

interface FilterRowProps {
  search: string
  onSearchChange: (value: string) => void
  fType: VehicleType | "all"
  onTypeFilterChange: (value: VehicleType | "all") => void
  fStatus: VehicleStatus | "all"
  onStatusFilterChange: (value: VehicleStatus | "all") => void
  fCompliance: ComplianceStatus | "all"
  onComplianceFilterChange: (value: ComplianceStatus | "all") => void
  hasActiveFilters: boolean
  onClearFilters: () => void
  view: ViewMode
  onViewChange: (view: ViewMode) => void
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
  fType,
  onTypeFilterChange,
  fStatus,
  onStatusFilterChange,
  fCompliance,
  onComplianceFilterChange,
  hasActiveFilters,
  onClearFilters,
  view,
  onViewChange,
}: FilterRowProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="flex min-w-[160px] flex-[1_1_100%] items-center gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2.5 min-[900px]:hidden">
        <Search className="size-4 flex-shrink-0 text-[var(--text-subtle)]" strokeWidth={2} />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search vehicle…"
          className="w-full border-none bg-transparent text-[13.5px] outline-none"
        />
      </div>

      <FilterSelect
        value={fType}
        onChange={onTypeFilterChange}
        options={[{ value: "all", label: "All Types" }, ...typeOptions.map((o) => ({ value: o.v, label: o.l }))]}
      />
      <FilterSelect
        value={fStatus}
        onChange={onStatusFilterChange}
        options={[
          { value: "all", label: "All Statuses" },
          { value: "idle", label: "Idle" },
          { value: "ontrip", label: "On-Trip" },
          { value: "maintenance", label: "Maintenance" },
          { value: "inactive", label: "Inactive" },
        ]}
      />
      <FilterSelect
        value={fCompliance}
        onChange={onComplianceFilterChange}
        options={[
          { value: "all", label: "All Compliance" },
          { value: "valid", label: "Valid" },
          { value: "soon", label: "Expiring Soon" },
          { value: "expired", label: "Expired" },
        ]}
      />

      {hasActiveFilters && (
        <button
          onClick={onClearFilters}
          className="border-none bg-transparent px-1 py-1.5 text-[13px] font-semibold text-[var(--status-blue-dot)]"
        >
          Clear
        </button>
      )}

      <div className="flex-1" />

      <div className="inline-flex gap-0.5 rounded-[9px] bg-[var(--border-subtle)] p-[3px]">
        <button
          onClick={() => onViewChange("table")}
          title="Table view"
          className={cn(
            "flex h-[30px] w-[34px] items-center justify-center rounded-[7px]",
            view === "table" ? "bg-[var(--surface-card)] text-[var(--text-heading)] shadow-[0_1px_2px_rgba(16,24,40,.1)]" : "bg-transparent text-[var(--text-subtle)]"
          )}
        >
          <List className="size-4" strokeWidth={1.9} />
        </button>
        <button
          onClick={() => onViewChange("grid")}
          title="Grid view"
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
