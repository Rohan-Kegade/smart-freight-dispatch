import { SearchCheck } from "lucide-react"

interface ActionBarProps {
  savedCount: number
  onViewAll: () => void
  onSaveDraft: () => void
  onSaveLater: () => void
  onSaveMatch: () => void
}

export function ActionBar({ savedCount, onViewAll, onSaveDraft, onSaveLater, onSaveMatch }: ActionBarProps) {
  return (
    <div className="sticky bottom-0 z-40 flex flex-wrap items-center justify-between gap-3.5 border-t border-[#e6e9ee] bg-white/[.94] px-4 py-3 shadow-[0_-4px_20px_rgba(16,24,40,.05)] backdrop-blur-md sm:px-6">
      <div className="hidden items-center gap-2 min-[620px]:inline-flex">
        <span className="font-mono text-[15px] font-bold text-[#2563eb]">{savedCount}</span>
        <span className="text-[12.5px] font-semibold text-[#667085]">saved this session</span>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault()
            onViewAll()
          }}
          className="text-[12.5px] font-bold"
        >
          View all
        </a>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-[9px]">
        <button onClick={onSaveDraft} className="rounded-[10px] border border-[#d5dae1] bg-white px-[15px] py-2.5 text-[13.5px] font-bold text-[#475467] hover:border-[#c3cad4] hover:bg-[#f4f6f8]">
          Save as Draft
        </button>
        <button onClick={onSaveLater} className="rounded-[10px] border border-[#2563eb] bg-[#eef4ff] px-[15px] py-2.5 text-[13.5px] font-bold text-[#1d4ed8] hover:bg-[#e2ecfe]">
          Save for Later
        </button>
        <button
          onClick={onSaveMatch}
          className="inline-flex items-center gap-2 rounded-[10px] border-none bg-[#2563eb] px-[17px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
        >
          <SearchCheck className="size-4" strokeWidth={2} />
          <span className="hidden sm:inline">Save & Find Match Now</span>
        </button>
      </div>
    </div>
  )
}
