import { Menu, RotateCw } from "lucide-react"
import { Link } from "react-router-dom"

interface MatchTopBarProps {
  onToggleNav: () => void
  rerunning: boolean
  onRerun: () => void
}

export function MatchTopBar({ onToggleNav, rerunning, onRerun }: MatchTopBarProps) {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between gap-3.5 border-b border-[#e6e9ee] bg-[#f4f6f8]/[.92] px-4 py-2.5 backdrop-blur-md sm:px-6 sm:py-3">
      <div className="flex min-w-0 items-center gap-3.5">
        <button
          onClick={onToggleNav}
          className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[#e3e7ec] bg-white text-[#475467] hover:bg-[#f4f6f8] sm:hidden"
        >
          <Menu className="size-5" strokeWidth={2} />
        </button>
        <div className="min-w-0">
          <div className="hidden items-center gap-[7px] text-xs font-semibold text-[#98a2b3] sm:flex">
            <Link to="/requests">Requests</Link>
            <span className="text-[#c3cad4]">/</span>
            <span className="font-mono text-[#98a2b3]">REQ-1042</span>
            <span className="text-[#c3cad4]">/</span>
            <span className="font-semibold text-[#667085]">Match & Assign</span>
          </div>
          <div className="mt-[3px] flex items-center gap-2.5">
            <h1 className="m-0 text-xl leading-tight font-extrabold tracking-tight">Find Best Match</h1>
            <span className="inline-flex items-center gap-[5px] rounded-full bg-[#fbf1e0] px-2.5 py-[3px] text-[11.5px] font-bold text-[#b45309]">
              <span className="size-1.5 flex-shrink-0 rounded-full bg-[#d97706]" />
              Urgent
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-shrink-0 items-center gap-2.5">
        <span className="hidden items-center gap-1.5 rounded-full bg-[#fbf1e0] px-3 py-[7px] text-xs font-bold text-[#b45309] min-[520px]:inline-flex">
          <span className="size-1.5 flex-shrink-0 rounded-full bg-[#d97706]" />
          Pending Match
        </span>
        <button
          onClick={onRerun}
          className="inline-flex items-center gap-[7px] rounded-[10px] border border-[#e3e7ec] bg-white px-3.5 py-2.5 text-[13px] font-bold text-[#344054] hover:bg-[#f4f6f8]"
        >
          {rerunning ? (
            <span className="size-[15px] flex-shrink-0 animate-spin rounded-full border-2 border-[#d5dae1] border-t-[#475467]" />
          ) : (
            <RotateCw className="size-4" strokeWidth={2} />
          )}
          <span className="hidden sm:inline">{rerunning ? "Re-running…" : "Re-run matching"}</span>
        </button>
      </div>
    </header>
  )
}
