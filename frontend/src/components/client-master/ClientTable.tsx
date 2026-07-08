import { Eye, Pencil, Power } from "lucide-react"
import { TypeBadge } from "@/components/client-master/TypeBadge"
import { StatusBadge } from "@/components/client-master/StatusBadge"
import type { Client, ClientStats } from "@/types/client"

interface ClientTableProps {
  clients: Client[]
  statsById: Map<string, ClientStats>
  onRowClick: (c: Client) => void
  onDeactivate: (c: Client) => void
}

const th = "px-3.5 py-[11px] text-left text-[11px] font-bold tracking-[.04em] whitespace-nowrap text-[var(--text-subtle)] uppercase"
const td = "px-3.5 py-[11px] align-middle"

export function ClientTable({ clients, statsById, onRowClick, onDeactivate }: ClientTableProps) {
  if (clients.length === 0) {
    return (
      <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[var(--text-subtle)]">
        <div className="text-sm font-bold text-[var(--text-muted)]">No clients match your filters</div>
        <div className="mt-1 text-[12.5px]">Try clearing search or filters.</div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1080px] border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-sidebar)]">
              <th className={th}>Company</th>
              <th className={th}>Type</th>
              <th className={th}>Primary Contact</th>
              <th className={th}>Total Requests</th>
              <th className={th}>Last Request</th>
              <th className={th}>Status</th>
              <th className={`${th} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => {
              const stats = statsById.get(c.id)
              return (
                <tr key={c.id} onClick={() => onRowClick(c)} className="cursor-pointer border-b border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-sidebar)]">
                  <td className={td}>
                    <div className="text-[13px] font-semibold text-[var(--text-heading)]">{c.companyName}</div>
                    <div className="mt-px text-[11px] text-[var(--text-subtle)]">{c.gstin || "No GSTIN on file"}</div>
                  </td>
                  <td className={td}>
                    <TypeBadge type={c.clientType} />
                  </td>
                  <td className={td}>
                    <div className="text-[12.5px] font-semibold whitespace-nowrap text-[var(--text-body)]">{c.primaryContact.name}</div>
                    <div className="font-mono text-[11px] text-[var(--text-subtle)]">{c.primaryContact.phone}</div>
                  </td>
                  <td className={td}>
                    <span className="font-mono text-[13px] font-semibold text-[var(--text-body)]">{stats?.totalRequestsCount ?? 0}</span>
                  </td>
                  <td className={td}>
                    <span className="text-[12.5px] whitespace-nowrap text-[var(--text-body)]">{stats?.lastRequestDate ?? "—"}</span>
                  </td>
                  <td className={td}>
                    <StatusBadge status={c.status} />
                  </td>
                  <td className={`${td} text-right`} onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex gap-[3px]">
                      <button
                        onClick={() => onRowClick(c)}
                        title="View"
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--border-subtle)] hover:text-[var(--text-body)]"
                      >
                        <Eye className="size-4" strokeWidth={1.8} />
                      </button>
                      <button
                        onClick={() => onRowClick(c)}
                        title="Edit"
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--border-subtle)] hover:text-[var(--text-body)]"
                      >
                        <Pencil className="size-4" strokeWidth={1.8} />
                      </button>
                      <button
                        onClick={() => onDeactivate(c)}
                        title="Deactivate"
                        disabled={c.status === "inactive"}
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--status-red-bg)] hover:text-[var(--status-red-fg)] disabled:pointer-events-none disabled:opacity-30"
                      >
                        <Power className="size-4" strokeWidth={1.8} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
