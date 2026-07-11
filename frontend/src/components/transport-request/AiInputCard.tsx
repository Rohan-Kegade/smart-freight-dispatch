import { Mic, Sparkles } from "lucide-react"
import { useTranslation } from "react-i18next"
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
  const { t } = useTranslation("requests")
  return (
    <div className="animate-in fade-in slide-in-from-bottom-1 rounded-[14px] border border-[var(--status-blue-bg)] bg-[var(--surface-card)] p-5 shadow-[0_1px_2px_rgba(16,24,40,.04)] duration-200">
      <div className="mb-3 flex items-center gap-[9px]">
        <div className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-[9px] bg-gradient-to-br from-[#6366f1] to-[#2563eb]">
          <Sparkles className="size-[17px] text-white" strokeWidth={2} />
        </div>
        <div>
          <div className="text-[15px] font-extrabold tracking-tight text-[var(--text-heading)]">{t("Describe the request")}</div>
          <div className="text-xs text-[var(--text-subtle)]">{t("Type, paste, or dictate what the client said — we'll extract the fields.")}</div>
        </div>
      </div>

      <div className="relative">
        <textarea
          value={aiText}
          onChange={(e) => onAiTextChange(e.target.value)}
          placeholder={t(
            'Type or paste the request as the client described it…  e.g. "Need to move 8 tons of packaged goods from Bhiwandi to Pune, pickup tomorrow morning, a bit urgent."'
          )}
          className="min-h-[116px] w-full rounded-xl border border-[var(--status-blue-bg)] bg-[var(--surface-card)] p-[14px] text-sm leading-[1.55] text-[var(--text-heading)] outline-none"
        />
        <div className="absolute right-3 bottom-3">
          {mic === "idle" && (
            <button
              onClick={onMic}
              className="inline-flex items-center gap-[7px] rounded-full border border-[var(--status-blue-bg)] bg-[var(--surface-card)] px-[13px] py-2 text-[12.5px] font-bold text-[#4f46e5] shadow-[0_1px_2px_rgba(16,24,40,.08)] hover:border-[var(--status-blue-bg)] hover:bg-[var(--status-violet-bg)]"
            >
              <Mic className="size-[18px]" strokeWidth={1.9} />
              {t("Dictate")}
            </button>
          )}
          {mic === "recording" && (
            <div className="inline-flex items-center gap-[9px] rounded-full border border-[var(--status-red-bg)] bg-[var(--surface-card)] px-[11px] py-[7px] shadow-[0_1px_2px_rgba(16,24,40,.08)]">
              <span className="size-2.5 flex-shrink-0 rounded-full bg-[var(--status-red-dot)] [animation:mic-pulse_1.4s_infinite]" />
              <span className="text-[12.5px] font-bold text-[var(--status-red-fg)]">{t("Listening…")}</span>
              <div className="mx-1 flex h-5 items-center gap-[2px]">
                {waveDelays.map((i) => (
                  <span
                    key={i}
                    className="inline-block w-[3px] rounded-sm bg-[var(--status-red-dot)] [transform-origin:center]"
                    style={{
                      height: 18,
                      animation: `wave-bar ${0.7 + (i % 4) * 0.12}s ease-in-out infinite`,
                      animationDelay: `${i * 0.08}s`,
                    }}
                  />
                ))}
              </div>
              <button onClick={onMic} className="rounded-2xl border-none bg-[var(--status-red-bg)] px-[11px] py-[5px] text-xs font-bold text-[var(--status-red-fg)]">
                {t("Stop")}
              </button>
            </div>
          )}
          {mic === "transcribing" && (
            <div className="inline-flex items-center gap-[9px] rounded-full border border-[var(--status-red-bg)] bg-[var(--surface-card)] px-[11px] py-[7px] shadow-[0_1px_2px_rgba(16,24,40,.08)]">
              <span className="size-3.5 flex-shrink-0 animate-spin rounded-full border-2 border-[var(--border-default)] border-t-[#475467]" />
              <span className="text-[12.5px] font-bold text-[var(--text-body)]">{t("Transcribing…")}</span>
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
          {parsing ? t("Parsing…") : t("Parse Request")}
        </button>
        <span className="text-xs text-[var(--text-subtle)]">
          {t("or switch to")}{" "}
          <a href="#" onClick={(e) => { e.preventDefault(); onSwitchManual() }}>
            {t("Manual Form")}
          </a>
        </span>
      </div>
    </div>
  )
}
