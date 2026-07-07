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
    <div className="animate-in fade-in slide-in-from-bottom-1 rounded-[14px] border border-[#e8ebef] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,.04)] duration-200">
      <div className="mb-1.5 flex items-center gap-[11px]">
        <span className="flex size-[26px] flex-shrink-0 items-center justify-center rounded-lg bg-[#eef1f4] text-[12.5px] font-extrabold text-[#475467]">A</span>
        <div>
          <div className="text-[15px] font-extrabold tracking-tight">Client & Contact</div>
          <div className="mt-px text-xs text-[#98a2b3]">Who is requesting the transport</div>
        </div>
      </div>

      <div className="mt-1 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div className="col-span-full">
          <FieldLabel label="Client company name" aiFilled={!!ai.clientName} />
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-[11px] size-4 -translate-y-1/2 text-[#98a2b3]" strokeWidth={2} />
            <input
              value={form.clientName}
              onChange={(e) => tr.setField("clientName", e.target.value)}
              onFocus={tr.onClientFocus}
              onBlur={tr.onClientBlur}
              placeholder="Search Client Master…"
              className={cn(
                "w-full rounded-[10px] border py-2.5 pr-3 pl-9 text-[13.5px] text-[#14171c] outline-none",
                fieldStateClass(verify.clientName ? "verify" : ai.clientName ? "ai" : "normal")
              )}
            />
            {tr.showClientDrop && (
              <div className="absolute top-[calc(100%+6px)] right-0 left-0 z-30 rounded-xl border border-[#e6e9ee] bg-white p-1.5 shadow-[0_12px_32px_rgba(16,24,40,.14)]">
                {tr.clientMatches.map((c) => (
                  <div
                    key={c.name}
                    onMouseDown={() => tr.onPickClient(c.name)}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-[9px] hover:bg-[#f5f7fa]"
                  >
                    <div className="flex size-[26px] flex-shrink-0 items-center justify-center rounded-[7px] bg-[#eef1f4] text-[11px] font-bold text-[#475467]">
                      {clientInitials(c.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#14171c]">{c.name}</div>
                      <div className="text-[11px] text-[#98a2b3]">{c.sub}</div>
                    </div>
                  </div>
                ))}
                <div
                  onMouseDown={tr.onAddClient}
                  className="mt-0.5 flex cursor-pointer items-center gap-2 rounded-lg border-t border-[#f0f2f5] px-2.5 py-2.5 text-[13px] font-bold text-[#2563eb] hover:bg-[#f5f7fa]"
                >
                  <Plus className="size-[15px]" strokeWidth={2.4} />
                  Add new client "{form.clientName}"
                </div>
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
            className={cn("w-full rounded-[10px] border px-3 py-2.5 text-[13.5px] text-[#14171c] outline-none", fieldStateClass(ai.contactPerson ? "ai" : "normal"))}
          />
        </div>

        <div>
          <FieldLabel label="Phone number" aiFilled={!!ai.phone} />
          <input
            value={form.phone}
            onChange={(e) => tr.setField("phone", e.target.value)}
            placeholder="+91 ‥‥‥"
            className={cn("w-full rounded-[10px] border px-3 py-2.5 text-[13.5px] text-[#14171c] outline-none", fieldStateClass(ai.phone ? "ai" : "normal"))}
          />
        </div>
      </div>
    </div>
  )
}
