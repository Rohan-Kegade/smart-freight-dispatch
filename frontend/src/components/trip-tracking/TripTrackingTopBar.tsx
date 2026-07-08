import { Menu, RefreshCw, Search } from "lucide-react"
import { cn } from "@/lib/utils"

interface TripTrackingTopBarProps {
  lastUpdated: string
  refreshing: boolean
  onRefresh: () => void
  search: string
  onSearchChange: (value: string) => void
  onToggleNav: () => void
}

export function TripTrackingTopBar({ lastUpdated, refreshing, onRefresh, search, onSearchChange, onToggleNav }: TripTrackingTopBarProps) {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between gap-3.5 border-b border-[#e6e9ee] bg-[#f4f6f8]/[.92] px-4 py-3 backdrop-blur-md sm:px-6 sm:py-3">
      <div className="flex min-w-0 items-center gap-3.5">
        <button
          onClick={onToggleNav}
          className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[#e3e7ec] bg-white text-[#475467] hover:bg-[#f4f6f8] sm:hidden"
        >
          <Menu className="size-5" strokeWidth={2} />
        </button>
        <div className="min-w-0">
          <h1 className="m-0 text-xl leading-tight font-extrabold tracking-tight">Trip Tracking</h1>
          <div className="mt-1 flex items-center gap-1.5">
            <span className="relative flex size-2 flex-shrink-0">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#16a34a] opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-[#16a34a]" />
            </span>
            <span className="text-xs font-bold text-[#15803d]">Live</span>
            <span className="text-xs text-[#98a2b3]">· Updated {lastUpdated}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-shrink-0 items-center gap-2.5">
        <div className="hidden w-[200px] items-center gap-2 rounded-[10px] border border-[#e3e7ec] bg-white px-3 py-2.5 min-[900px]:flex">
          <Search className="size-[15px] flex-shrink-0 text-[#98a2b3]" strokeWidth={2} />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search trip, client…"
            className="w-full border-none bg-transparent text-[13px] text-[#14171c] outline-none"
          />
        </div>
        <button
          onClick={onRefresh}
          title="Refresh"
          className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[#e3e7ec] bg-white text-[#475467] hover:border-[#d5dae1] hover:bg-[#f4f6f8]"
        >
          <RefreshCw className={cn("size-[18px]", refreshing && "animate-spin")} strokeWidth={1.9} />
        </button>
      </div>
    </header>
  )
}
