import { ChevronDown } from "lucide-react"
import type { ExceptionSeverity, ExceptionStatusFilter, ExceptionType } from "@/types/trip-tracking"

interface ExceptionFilterRowProps {
  eType: ExceptionType | ""
  onEType: (value: ExceptionType | "") => void
  eSeverity: ExceptionSeverity | ""
  onESeverity: (value: ExceptionSeverity | "") => void
  eStatus: ExceptionStatusFilter
  onEStatus: (value: ExceptionStatusFilter) => void
}

function Select<T extends string>({ value, onChange, children }: { value: T; onChange: (v: T) => void; children: React.ReactNode }) {
  return (
    <div className="relative inline-flex">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="appearance-none rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] py-2.5 pr-[30px] pl-3 text-[12.5px] font-semibold text-[var(--text-body)]"
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-[13px] -translate-y-1/2 text-[var(--text-subtle)]" strokeWidth={2.2} />
    </div>
  )
}

export function ExceptionFilterRow({ eType, onEType, eSeverity, onESeverity, eStatus, onEStatus }: ExceptionFilterRowProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={eType} onChange={onEType}>
        <option value="">All types</option>
        <option value="delay">Delay</option>
        <option value="breakdown">Breakdown</option>
        <option value="unresponsive">Unresponsive</option>
        <option value="deviation">Route Deviation</option>
        <option value="complaint">Client Complaint</option>
        <option value="other">Other</option>
      </Select>
      <Select value={eSeverity} onChange={onESeverity}>
        <option value="">All severity</option>
        <option value="warning">Warning</option>
        <option value="critical">Critical</option>
      </Select>
      <Select value={eStatus} onChange={onEStatus}>
        <option value="open">Open</option>
        <option value="resolved">Resolved</option>
        <option value="all">All</option>
      </Select>
    </div>
  )
}
