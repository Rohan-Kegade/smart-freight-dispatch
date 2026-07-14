import { ChevronDown, X } from "lucide-react"
import { useTranslation } from "react-i18next"
import { ColumnPicker } from "@/components/shell/ColumnPicker"
import type { ColumnDef } from "@/hooks/useColumnVisibility"
import type { CargoCategory, RequestDateFilter, RequestPriority, RequestTypeFilter } from "@/types/request"

interface FilterRowProps {
  fPriority: RequestPriority | ""
  onFPriority: (value: RequestPriority | "") => void
  fCategory: CargoCategory | ""
  onFCategory: (value: CargoCategory | "") => void
  fDate: RequestDateFilter
  onFDate: (value: RequestDateFilter) => void
  fType: RequestTypeFilter
  onFType: (value: RequestTypeFilter) => void
  hasActiveFilters: boolean
  onClearFilters: () => void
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
  const { t } = useTranslation("requests")
  return (
    <div className="relative inline-flex">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="appearance-none rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] py-2.5 pr-[30px] pl-3 text-[12.5px] font-semibold text-[var(--text-body)]"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {t(o.label)}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-[13px] -translate-y-1/2 text-[var(--text-subtle)]" strokeWidth={2.2} />
    </div>
  )
}

export function FilterRow({
  fPriority,
  onFPriority,
  fCategory,
  onFCategory,
  fDate,
  onFDate,
  fType,
  onFType,
  hasActiveFilters,
  onClearFilters,
  columns,
  isColumnVisible,
  onToggleColumn,
  onResetColumns,
}: FilterRowProps) {
  const { t: tc } = useTranslation("common")
  return (
    <div className="flex flex-wrap items-center gap-2 px-4 pt-3.5 sm:px-6">
      <FilterSelect
        value={fPriority}
        onChange={onFPriority}
        options={[
          { value: "", label: "All priorities" },
          { value: "standard", label: "Standard" },
          { value: "urgent", label: "Urgent" },
          { value: "critical", label: "Critical" },
        ]}
      />
      <FilterSelect
        value={fCategory}
        onChange={onFCategory}
        options={[
          { value: "", label: "All cargo" },
          { value: "Perishable", label: "Perishable" },
          { value: "Fragile", label: "Fragile" },
          { value: "Hazmat", label: "Hazmat" },
          { value: "Liquid", label: "Liquid" },
          { value: "ODC", label: "Oversized / ODC" },
          { value: "Standard Dry", label: "Standard Dry" },
        ]}
      />
      <FilterSelect
        value={fDate}
        onChange={onFDate}
        options={[
          { value: "", label: "Any pickup date" },
          { value: "today", label: "Today" },
          { value: "tomorrow", label: "Tomorrow" },
          { value: "week", label: "This week" },
        ]}
      />
      <FilterSelect
        value={fType}
        onChange={onFType}
        options={[
          { value: "", label: "Ad-hoc & recurring" },
          { value: "adhoc", label: "Ad-hoc only" },
          { value: "recurring", label: "Recurring only" },
        ]}
      />
      {hasActiveFilters && (
        <button onClick={onClearFilters} className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[var(--status-red-dot)]">
          <X className="size-[13px]" strokeWidth={2.2} />
          {tc("clearFilters")}
        </button>
      )}

      <div className="flex-1" />

      <ColumnPicker columns={columns} isVisible={isColumnVisible} onToggle={onToggleColumn} onReset={onResetColumns} />
    </div>
  )
}
