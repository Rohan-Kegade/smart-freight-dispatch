import { ChevronDown, Search } from "lucide-react"
import { typeOptions } from "@/lib/mock-data/vehicles"
import type { Client } from "@/types/client"
import type { RecurrencePattern, ScheduledRouteStatus } from "@/types/scheduled-route"
import type { VehicleType } from "@/types/vehicle"

interface FilterRowProps {
  search: string
  onSearchChange: (value: string) => void
  fStatus: ScheduledRouteStatus | "all"
  onStatusFilterChange: (value: ScheduledRouteStatus | "all") => void
  fPattern: RecurrencePattern | "all"
  onPatternFilterChange: (value: RecurrencePattern | "all") => void
  fClientId: string
  onClientFilterChange: (value: string) => void
  fVehicleType: VehicleType | "all"
  onVehicleTypeFilterChange: (value: VehicleType | "all") => void
  clients: Client[]
  hasActiveFilters: boolean
  onClearFilters: () => void
}

function FilterSelect<T extends string>({ value, onChange, options }: { value: T; onChange: (value: T) => void; options: { value: T; label: string }[] }) {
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
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-[var(--text-subtle)]" strokeWidth={2.2} />
    </div>
  )
}

export function FilterRow({
  search,
  onSearchChange,
  fStatus,
  onStatusFilterChange,
  fPattern,
  onPatternFilterChange,
  fClientId,
  onClientFilterChange,
  fVehicleType,
  onVehicleTypeFilterChange,
  clients,
  hasActiveFilters,
  onClearFilters,
}: FilterRowProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="flex min-w-[160px] flex-[1_1_100%] items-center gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2.5 min-[900px]:hidden">
        <Search className="size-4 flex-shrink-0 text-[var(--text-subtle)]" strokeWidth={2} />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search routes…"
          className="w-full border-none bg-transparent text-[13.5px] outline-none"
        />
      </div>

      <FilterSelect
        value={fStatus}
        onChange={onStatusFilterChange}
        options={[
          { value: "all", label: "All Statuses" },
          { value: "active", label: "Active" },
          { value: "paused", label: "Paused" },
          { value: "ended", label: "Ended" },
        ]}
      />
      <FilterSelect
        value={fPattern}
        onChange={onPatternFilterChange}
        options={[
          { value: "all", label: "All Patterns" },
          { value: "daily", label: "Daily" },
          { value: "weekly", label: "Weekly" },
          { value: "custom-days", label: "Custom Days" },
        ]}
      />
      <FilterSelect
        value={fClientId}
        onChange={onClientFilterChange}
        options={[{ value: "all", label: "All Clients" }, ...clients.map((c) => ({ value: c.id, label: c.companyName }))]}
      />
      <FilterSelect
        value={fVehicleType}
        onChange={onVehicleTypeFilterChange}
        options={[{ value: "all", label: "All Vehicle Types" }, ...typeOptions.map((o) => ({ value: o.v, label: o.l }))]}
      />

      {hasActiveFilters && (
        <button onClick={onClearFilters} className="border-none bg-transparent px-1 py-1.5 text-[13px] font-semibold text-[var(--status-blue-dot)]">
          Clear
        </button>
      )}
    </div>
  )
}
