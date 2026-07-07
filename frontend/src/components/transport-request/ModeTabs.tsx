import { Sparkles, AlignLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import type { RequestMode } from "@/types/transport-request"

interface ModeTabsProps {
  mode: RequestMode
  onModeChange: (mode: RequestMode) => void
}

export function ModeTabs({ mode, onModeChange }: ModeTabsProps) {
  const aiOn = mode === "ai"
  return (
    <div className="sticky top-[59px] z-40 border-b border-[#e6e9ee] bg-[#f4f6f8] px-4 pt-3.5 sm:top-[60px] sm:px-6">
      <div className="inline-flex gap-1 rounded-xl bg-[#e9edf1] p-1">
        <button
          onClick={() => onModeChange("ai")}
          className={cn(
            "inline-flex items-center gap-2 rounded-[9px] px-[18px] py-2.5 text-[13.5px] font-bold transition-colors",
            aiOn ? "bg-white text-[#4f46e5] shadow-[0_1px_3px_rgba(16,24,40,.14)]" : "bg-transparent text-[#8b96a5]"
          )}
        >
          <Sparkles className="size-4" strokeWidth={1.9} />
          AI Assisted <span className={cn("hidden text-[11px] font-semibold sm:inline", aiOn ? "text-[#8b8ff0]" : "text-[#b0b7c3]")}>Voice / Text</span>
        </button>
        <button
          onClick={() => onModeChange("manual")}
          className={cn(
            "inline-flex items-center gap-2 rounded-[9px] px-[18px] py-2.5 text-[13.5px] font-bold transition-colors",
            !aiOn ? "bg-white text-[#14171c] shadow-[0_1px_3px_rgba(16,24,40,.14)]" : "bg-transparent text-[#8b96a5]"
          )}
        >
          <AlignLeft className="size-4" strokeWidth={1.9} />
          Manual Form
        </button>
      </div>
    </div>
  )
}
