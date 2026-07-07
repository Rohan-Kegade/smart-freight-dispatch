import { Mic, Sparkles } from "lucide-react"
import type { MicState } from "@/types/transport-request"

interface AiInputCardProps {
  aiText: string
  onAiTextChange: (value: string) => void
  mic: MicState
  onMic: () => void
  parsing: boolean
  onParse: () => void
  onSwitchManual: () => void
}

const waveDelays = [0, 1, 2, 3, 4, 5, 6, 7, 8]

export function AiInputCard({ aiText, onAiTextChange, mic, onMic, parsing, onParse, onSwitchManual }: AiInputCardProps) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-1 rounded-[14px] border border-[#dfe1fb] bg-gradient-to-b from-[#fbfbff] to-white p-5 shadow-[0_1px_2px_rgba(16,24,40,.04)] duration-200">
      <div className="mb-3 flex items-center gap-[9px]">
        <div className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-[9px] bg-gradient-to-br from-[#6366f1] to-[#2563eb]">
          <Sparkles className="size-[17px] text-white" strokeWidth={2} />
        </div>
        <div>
          <div className="text-[15px] font-extrabold tracking-tight">Describe the request</div>
          <div className="text-xs text-[#98a2b3]">Type, paste, or dictate what the client said — we'll extract the fields.</div>
        </div>
      </div>

      <div className="relative">
        <textarea
          value={aiText}
          onChange={(e) => onAiTextChange(e.target.value)}
          placeholder={
            'Type or paste the request as the client described it…  e.g. "Need to move 8 tons of packaged goods from Bhiwandi to Pune, pickup tomorrow morning, a bit urgent."'
          }
          className="min-h-[116px] w-full rounded-xl border border-[#d9dcf0] bg-white p-[14px] text-sm leading-[1.55] text-[#14171c] outline-none"
        />
        <div className="absolute right-3 bottom-3">
          {mic === "idle" && (
            <button
              onClick={onMic}
              className="inline-flex items-center gap-[7px] rounded-full border border-[#d9dcf0] bg-white px-[13px] py-2 text-[12.5px] font-bold text-[#4f46e5] shadow-[0_1px_2px_rgba(16,24,40,.08)] hover:border-[#c3c6ef] hover:bg-[#f3f3fe]"
            >
              <Mic className="size-[18px]" strokeWidth={1.9} />
              Dictate
            </button>
          )}
          {mic === "recording" && (
            <div className="inline-flex items-center gap-[9px] rounded-full border border-[#f0d4d4] bg-white px-[11px] py-[7px] shadow-[0_1px_2px_rgba(16,24,40,.08)]">
              <span className="size-2.5 flex-shrink-0 rounded-full bg-[#dc2626] [animation:mic-pulse_1.4s_infinite]" />
              <span className="text-[12.5px] font-bold text-[#c0261c]">Listening…</span>
              <div className="mx-1 flex h-5 items-center gap-[2px]">
                {waveDelays.map((i) => (
                  <span
                    key={i}
                    className="inline-block w-[3px] rounded-sm bg-[#dc2626] [transform-origin:center]"
                    style={{
                      height: 18,
                      animation: `wave-bar ${0.7 + (i % 4) * 0.12}s ease-in-out infinite`,
                      animationDelay: `${i * 0.08}s`,
                    }}
                  />
                ))}
              </div>
              <button onClick={onMic} className="rounded-2xl border-none bg-[#fbe9e9] px-[11px] py-[5px] text-xs font-bold text-[#c0261c]">
                Stop
              </button>
            </div>
          )}
          {mic === "transcribing" && (
            <div className="inline-flex items-center gap-[9px] rounded-full border border-[#f0d4d4] bg-white px-[11px] py-[7px] shadow-[0_1px_2px_rgba(16,24,40,.08)]">
              <span className="size-3.5 flex-shrink-0 animate-spin rounded-full border-2 border-[#d5dae1] border-t-[#475467]" />
              <span className="text-[12.5px] font-bold text-[#475467]">Transcribing…</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
        <button
          onClick={onParse}
          className="inline-flex items-center gap-2 rounded-[10px] border-none bg-gradient-to-br from-[#6366f1] to-[#4f46e5] px-5 py-2.5 text-sm font-bold text-white shadow-[0_2px_10px_rgba(79,70,229,.35)] hover:brightness-[1.06] disabled:opacity-85"
          disabled={parsing}
        >
          {parsing ? (
            <span className="size-[15px] flex-shrink-0 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          ) : (
            <Sparkles className="size-4" strokeWidth={2} />
          )}
          {parsing ? "Parsing…" : "Parse Request"}
        </button>
        <span className="text-xs text-[#b0b7c3]">
          or switch to{" "}
          <a href="#" onClick={(e) => { e.preventDefault(); onSwitchManual() }}>
            Manual Form
          </a>
        </span>
      </div>
    </div>
  )
}
