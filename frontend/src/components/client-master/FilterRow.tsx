import { ChevronDown, Search } from "lucide-react"
import { useTranslation } from "react-i18next"
import { ColumnPicker } from "@/components/shell/ColumnPicker"
import type { ColumnDef } from "@/hooks/useColumnVisibility"
import type { ClientStatus, ClientType } from "@/types/client"

interface FilterRowProps {
  search: string
  onSearchChange: (value: string) => void
  fType: ClientType | "all"
  onTypeFilterChange: (value: ClientType | "all") => void
  fStatus: ClientStatus | "all"
  onStatusFilterChange: (value: ClientStatus | "all") => void
  hasActiveFilters: boolean
  onClearFilters: () => void
  columns: ColumnDef[]
  isColumnVisible: (key: string) => boolean
  onToggleColumn: (key: string) => void
  onResetColumns: () => void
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
  fType,
  onTypeFilterChange,
  fStatus,
  onStatusFilterChange,
  hasActiveFilters,
  onClearFilters,
  columns,
  isColumnVisible,
  onToggleColumn,
  onResetColumns,
}: FilterRowProps) {
  const { t } = useTranslation("clients")
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="flex min-w-[160px] flex-[1_1_100%] items-center gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2.5 min-[900px]:hidden">
        <Search className="size-4 flex-shrink-0 text-[var(--text-subtle)]" strokeWidth={2} />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t("Search clients…")}
          className="w-full border-none bg-transparent text-[13.5px] outline-none"
        />
      </div>

      <FilterSelect
        value={fType}
        onChange={onTypeFilterChange}
        options={[
          { value: "all", label: t("All Types") },
          { value: "contracted", label: t("Contracted") },
          { value: "adhoc", label: t("Ad-hoc") },
        ]}
      />
      <FilterSelect
        value={fStatus}
        onChange={onStatusFilterChange}
        options={[
          { value: "all", label: t("All Statuses") },
          { value: "active", label: t("Active") },
          { value: "inactive", label: t("Inactive") },
        ]}
      />

      {hasActiveFilters && (
        <button onClick={onClearFilters} className="border-none bg-transparent px-1 py-1.5 text-[13px] font-semibold text-[var(--status-blue-dot)]">
          {t("Clear")}
        </button>
      )}

      <div className="flex-1" />

      <ColumnPicker columns={columns} isVisible={isColumnVisible} onToggle={onToggleColumn} onReset={onResetColumns} />
    </div>
  )
}
