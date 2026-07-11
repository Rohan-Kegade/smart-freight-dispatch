import { Plus, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { FieldLabel } from "@/components/transport-request/FieldLabel"
import { clientInitials, fieldStateClass } from "@/lib/transport-request-utils"
import type { UseTransportRequest } from "@/hooks/useTransportRequest"

interface ClientContactSectionProps {
  tr: UseTransportRequest
}

export function ClientContactSection({ tr }: ClientContactSectionProps) {
  const { form, ai, verify } = tr

  return (
    <div className="animate-in fade-in slide-in-from-bottom-1 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-[0_1px_2px_rgba(16,24,40,.04)] duration-200">
      <div className="mb-1.5 flex items-center gap-[11px]">
        <span className="flex size-[26px] flex-shrink-0 items-center justify-center rounded-lg bg-[var(--border-subtle)] text-[12.5px] font-extrabold text-[var(--text-body)]">A</span>
        <div>
          <div className="text-[15px] font-extrabold tracking-tight">Client & Contact</div>
          <div className="mt-px text-xs text-[var(--text-subtle)]">Who is requesting the transport</div>
        </div>
      </div>

      <div className="mt-1 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div className="col-span-full">
          <FieldLabel label="Client company name" aiFilled={!!ai.clientName} />
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-[11px] size-4 -translate-y-1/2 text-[var(--text-subtle)]" strokeWidth={2} />
            <input
              value={form.clientName}
              onChange={(e) => tr.onClientNameChange(e.target.value)}
              onFocus={tr.onClientFocus}
              onBlur={tr.onClientBlur}
              placeholder="Search Client Master…"
              className={cn(
                "w-full rounded-[10px] border py-2.5 pr-3 pl-9 text-[13.5px] text-[var(--text-heading)] outline-none",
                fieldStateClass(verify.clientName ? "verify" : ai.clientName ? "ai" : "normal")
              )}
            />
            {tr.showClientDrop && (
              <div className="absolute top-[calc(100%+6px)] right-0 left-0 z-30 max-h-[260px] overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1.5 shadow-[0_12px_32px_rgba(16,24,40,.14)]">
                {tr.clientMatches.length === 0 && (
                  <div className="px-2.5 py-2 text-[12.5px] text-[var(--text-subtle)]">No clients in Client Master yet</div>
                )}
                {tr.clientMatches.map((c) => (
                  <div
                    key={c.id}
                    onMouseDown={() => tr.onPickClient(c.id)}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-[9px] hover:bg-[var(--surface-page)]"
                  >
                    <div className="flex size-[26px] flex-shrink-0 items-center justify-center rounded-[7px] bg-[var(--border-subtle)] text-[11px] font-bold text-[var(--text-body)]">
                      {clientInitials(c.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[var(--text-heading)]">{c.name}</div>
                      <div className="text-[11px] text-[var(--text-subtle)]">{c.sub}</div>
                    </div>
                  </div>
                ))}
                {form.clientName.trim().length > 0 && !tr.hasExactClientMatch && (
                  <div
                    onMouseDown={tr.onAddClient}
                    className="mt-0.5 flex cursor-pointer items-center gap-2 rounded-lg border-t border-[var(--border-subtle)] px-2.5 py-2.5 text-[13px] font-bold text-[var(--status-blue-dot)] hover:bg-[var(--surface-page)]"
                  >
                    <Plus className="size-[15px]" strokeWidth={2.4} />
                    Add new client "{form.clientName}"
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div>
          <FieldLabel label="Contact person" aiFilled={!!ai.contactPerson} />
          <input
            value={form.contactPerson}
            onChange={(e) => tr.setField("contactPerson", e.target.value)}
            placeholder="Full name"
            className={cn("w-full rounded-[10px] border px-3 py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none", fieldStateClass(ai.contactPerson ? "ai" : "normal"))}
          />
        </div>

        <div>
          <FieldLabel label="Phone number" aiFilled={!!ai.phone} />
          <input
            value={form.phone}
            onChange={(e) => tr.setField("phone", e.target.value)}
            placeholder="+91 ‥‥‥"
            className={cn("w-full rounded-[10px] border px-3 py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none", fieldStateClass(ai.phone ? "ai" : "normal"))}
          />
        </div>
      </div>
    </div>
  )
}
