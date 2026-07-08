import { Menu, Plus, Search } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"

interface RequestsTopBarProps {
  total: number
  pendingCount: number
  search: string
  onSearchChange: (value: string) => void
  onToggleNav: () => void
  onExport: () => void
}

export function RequestsTopBar({ total, pendingCount, search, onSearchChange, onToggleNav, onExport }: RequestsTopBarProps) {
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between gap-3.5 border-b border-[#e6e9ee] bg-[#f4f6f8]/90 px-4 py-3 backdrop-blur-md sm:px-6 sm:py-3.5">
      <div className="flex min-w-0 items-center gap-3.5">
        <button
          onClick={onToggleNav}
          className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[#e3e7ec] bg-white text-[#475467] hover:bg-[#f4f6f8] sm:hidden"
        >
          <Menu className="size-5" strokeWidth={2} />
        </button>
        <div className="min-w-0">
          <h1 className="m-0 text-xl leading-tight font-extrabold tracking-tight">Requests</h1>
          <div className="mt-[3px] hidden text-[12.5px] font-medium text-[#98a2b3] sm:block">
            {total} total ·{" "}
            <span className="font-semibold text-[#b45309]">{pendingCount} awaiting match</span>
          </div>
        </div>
      </div>

      <div className="flex flex-shrink-0 items-center gap-2.5">
        <div className="hidden w-[220px] items-center gap-2 rounded-[10px] border border-[#e3e7ec] bg-white px-3 py-2.5 min-[900px]:flex lg:w-[240px]">
          <Search className="size-[15px] flex-shrink-0 text-[#98a2b3]" strokeWidth={2} />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search ID, client, route…"
            className="w-full border-none bg-transparent text-[13px] text-[#14171c] outline-none"
          />
        </div>
        <button
          onClick={onExport}
          title="Export"
          className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[#e3e7ec] bg-white text-[#475467] hover:border-[#d5dae1] hover:bg-[#f4f6f8]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v12" />
            <polyline points="7 10 12 15 17 10" />
            <path d="M5 21h14" />
          </svg>
        </button>
        <Button
          onClick={() => navigate("/requests/new")}
          className="gap-1.5 rounded-[10px] bg-[#2563eb] px-2.5 text-sm font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:bg-[#2563eb] hover:brightness-110 sm:px-4"
        >
          <Plus className="size-[17px]" strokeWidth={2.4} />
          <span className="hidden sm:inline">New Request</span>
        </Button>
      </div>
    </header>
  )
}
