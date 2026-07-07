import { ChevronDown, FileText, MoveRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { requestSummary } from "@/lib/mock-data/match-assign"

interface RequestSummaryCardProps {
  open: boolean
  onToggle: () => void
  onEdit: () => void
}

const categoryStyle = (label: string) =>
  label.startsWith("Perishable") ? { bg: "#e6f6fb", color: "#0e7490" } : { bg: "#fdf4e3", color: "#b45309" }

export function RequestSummaryCard({ open, onToggle, onEdit }: RequestSummaryCardProps) {
  const req = requestSummary

  return (
    <div className="overflow-hidden rounded-[14px] border border-[#e8ebef] bg-white shadow-[0_1px_2px_rgba(16,24,40,.04)]">
      <div className="flex cursor-pointer items-center justify-between gap-3.5 p-[14px_18px] px-[18px] py-[14px]" onClick={onToggle}>
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <div className="flex size-[34px] flex-shrink-0 items-center justify-center rounded-[9px] bg-[#eef1f4] text-[#475467]">
            <FileText className="size-[18px]" strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[15px] font-extrabold tracking-tight">{req.client}</span>
              <span className="font-mono text-[11px] font-semibold text-[#98a2b3]">{req.reqId}</span>
            </div>
            <div className="mt-0.5 overflow-hidden text-ellipsis whitespace-nowrap text-[12.5px] text-[#98a2b3]">
              {req.pickup} → {req.drop} · {req.cargoShort}
            </div>
          </div>
        </div>
        <div className="flex flex-shrink-0 items-center gap-3">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onEdit()
            }}
            className="text-[12.5px] font-bold whitespace-nowrap"
          >
            Edit request
          </a>
          <button className="flex size-8 flex-shrink-0 items-center justify-center rounded-lg border border-[#e3e7ec] bg-white">
            <ChevronDown className={cn("size-4 text-[#98a2b3] transition-transform", open && "rotate-180")} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {open && (
        <div className="animate-in fade-in slide-in-from-top-1 border-t border-[#f0f2f5] px-[18px] pt-0.5 pb-[18px] duration-150">
          <div className="mt-3.5 grid grid-cols-2 gap-x-[22px] gap-y-4 sm:grid-cols-3">
            <div>
              <div className="mb-1 text-[10px] font-bold tracking-[.05em] text-[#98a2b3] uppercase">Contact</div>
              <div className="text-[13.5px] font-semibold text-[#344054]">{req.contact}</div>
              <div className="mt-0.5 text-xs text-[#98a2b3]">{req.phone}</div>
            </div>
            <div>
              <div className="mb-1 text-[10px] font-bold tracking-[.05em] text-[#98a2b3] uppercase">Cargo</div>
              <div className="text-[13.5px] font-semibold text-[#344054]">{req.cargo}</div>
              <div className="mt-[5px] flex flex-wrap gap-[5px]">
                {req.categories.map((c) => {
                  const cs = categoryStyle(c)
                  return (
                    <span key={c} className="rounded-full px-[9px] py-[3px] text-[11px] font-bold" style={{ background: cs.bg, color: cs.color }}>
                      {c}
                    </span>
                  )
                })}
              </div>
            </div>
            <div>
              <div className="mb-1 text-[10px] font-bold tracking-[.05em] text-[#98a2b3] uppercase">Weight / Volume</div>
              <div className="text-[13.5px] font-semibold text-[#344054]">{req.weight}</div>
              <div className="mt-0.5 text-xs text-[#98a2b3]">{req.volume}</div>
            </div>
            <div>
              <div className="mb-1 text-[10px] font-bold tracking-[.05em] text-[#98a2b3] uppercase">Route</div>
              <div className="mt-0.5 flex items-center gap-[7px]">
                <span className="text-[13.5px] font-bold text-[#344054]">{req.pickup}</span>
                <MoveRight className="size-[15px] flex-shrink-0 text-[#98a2b3]" strokeWidth={2} />
                <span className="text-[13.5px] font-bold text-[#344054]">{req.drop}</span>
              </div>
              <div className="mt-0.5 text-xs text-[#98a2b3]">{req.distance}</div>
            </div>
            <div>
              <div className="mb-1 text-[10px] font-bold tracking-[.05em] text-[#98a2b3] uppercase">Pickup window</div>
              <div className="text-[13.5px] font-semibold text-[#344054]">{req.pickupTime}</div>
              <div className="mt-0.5 text-xs text-[#98a2b3]">Deliver by {req.deliverBy}</div>
            </div>
            <div>
              <div className="mb-1 text-[10px] font-bold tracking-[.05em] text-[#98a2b3] uppercase">Client quoted rate</div>
              <div className="font-mono text-[17px] font-extrabold text-[#14171c]">{req.quoted}</div>
            </div>
            <div className="col-span-full">
              <div className="mb-1 text-[10px] font-bold tracking-[.05em] text-[#98a2b3] uppercase">Special handling</div>
              <div className="text-[13.5px] font-semibold text-[#344054]">{req.notes}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
