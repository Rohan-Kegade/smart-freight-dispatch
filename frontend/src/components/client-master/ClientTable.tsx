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

const th = "px-3.5 py-[11px] text-left text-[11px] font-bold tracking-[.04em] whitespace-nowrap text-[#8b96a5] uppercase"
const td = "px-3.5 py-[11px] align-middle"

export function ClientTable({ clients, statsById, onRowClick, onDeactivate }: ClientTableProps) {
  if (clients.length === 0) {
    return (
      <div className="rounded-[14px] border border-[#e8ebef] bg-white p-12 text-center text-[#98a2b3]">
        <div className="text-sm font-bold text-[#667085]">No clients match your filters</div>
        <div className="mt-1 text-[12.5px]">Try clearing search or filters.</div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-[14px] border border-[#e8ebef] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1080px] border-collapse">
          <thead>
            <tr className="border-b border-[#e8ebef] bg-[#f8fafc]">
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
                <tr key={c.id} onClick={() => onRowClick(c)} className="cursor-pointer border-b border-[#f0f2f5] bg-white hover:bg-[#f8fafc]">
                  <td className={td}>
                    <div className="text-[13px] font-semibold text-[#14171c]">{c.companyName}</div>
                    <div className="mt-px text-[11px] text-[#98a2b3]">{c.gstin || "No GSTIN on file"}</div>
                  </td>
                  <td className={td}>
                    <TypeBadge type={c.clientType} />
                  </td>
                  <td className={td}>
                    <div className="text-[12.5px] font-semibold whitespace-nowrap text-[#344054]">{c.primaryContact.name}</div>
                    <div className="font-mono text-[11px] text-[#98a2b3]">{c.primaryContact.phone}</div>
                  </td>
                  <td className={td}>
                    <span className="font-mono text-[13px] font-semibold text-[#344054]">{stats?.totalRequestsCount ?? 0}</span>
                  </td>
                  <td className={td}>
                    <span className="text-[12.5px] whitespace-nowrap text-[#475467]">{stats?.lastRequestDate ?? "—"}</span>
                  </td>
                  <td className={td}>
                    <StatusBadge status={c.status} />
                  </td>
                  <td className={`${td} text-right`} onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex gap-[3px]">
                      <button
                        onClick={() => onRowClick(c)}
                        title="View"
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[#98a2b3] hover:bg-[#eef1f4] hover:text-[#344054]"
                      >
                        <Eye className="size-4" strokeWidth={1.8} />
                      </button>
                      <button
                        onClick={() => onRowClick(c)}
                        title="Edit"
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[#98a2b3] hover:bg-[#eef1f4] hover:text-[#344054]"
                      >
                        <Pencil className="size-4" strokeWidth={1.8} />
                      </button>
                      <button
                        onClick={() => onDeactivate(c)}
                        title="Deactivate"
                        disabled={c.status === "inactive"}
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[#98a2b3] hover:bg-[#fbe9e9] hover:text-[#c0261c] disabled:pointer-events-none disabled:opacity-30"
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
