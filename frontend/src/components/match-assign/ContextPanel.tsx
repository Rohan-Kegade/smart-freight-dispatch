import { X } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import type { ExcludedCandidate, PanelTab } from "@/types/match-assign"

interface ContextPanelProps {
  tab: PanelTab
  onTabChange: (tab: PanelTab) => void
  excluded: ExcludedCandidate[]
}

interface MapPin {
  color: string
  x: string
  y: string
  glyph: string
  label: string
  big?: boolean
}

export function ContextPanel({ tab, onTabChange, excluded }: ContextPanelProps) {
  const { t } = useTranslation("matchAssign")

  const mapPins: MapPin[] = [
    { color: "var(--status-green-dot)", x: "18%", y: "62%", glyph: "P", label: t("Pickup") },
    { color: "var(--status-red-dot)", x: "76%", y: "30%", glyph: "D", label: t("Drop") },
    { color: "var(--status-blue-dot)", x: "26%", y: "55%", glyph: "1", label: "QR-9900 · 2.1km", big: true },
    { color: "#60a5fa", x: "34%", y: "72%", glyph: "2", label: "EG-5050 · 9km" },
    { color: "#60a5fa", x: "12%", y: "40%", glyph: "3", label: "YZ-8899 · 4km" },
  ]

  return (
    <div className="overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[0_1px_2px_rgba(16,24,40,.04)]">
      <div className="flex gap-1 border-b border-[var(--border-subtle)] bg-[var(--surface-sidebar)] p-1.5">
        <button
          onClick={() => onTabChange("map")}
          className={cn(
            "flex-1 rounded-lg px-2.5 py-2 text-[12.5px] font-bold",
            tab === "map" ? "bg-[var(--surface-card)] text-[var(--text-heading)] shadow-[0_1px_2px_rgba(16,24,40,.1)]" : "bg-transparent text-[var(--text-subtle)]"
          )}
        >
          {t("Alternatives map")}
        </button>
        <button
          onClick={() => onTabChange("why")}
          className={cn(
            "flex-1 rounded-lg px-2.5 py-2 text-[12.5px] font-bold",
            tab === "why" ? "bg-[var(--surface-card)] text-[var(--text-heading)] shadow-[0_1px_2px_rgba(16,24,40,.1)]" : "bg-transparent text-[var(--text-subtle)]"
          )}
        >
          {t("Why not others?")}
        </button>
      </div>

      {tab === "map" ? (
        <div className="p-3.5">
          <div className="relative h-[260px] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-gradient-to-br from-[#eef3f0] to-[#e8eef4]">
            <div className="absolute top-[30%] right-0 left-0 h-0.5 bg-[rgba(148,163,184,.35)]" />
            <div className="absolute top-0 bottom-0 left-[55%] w-0.5 bg-[rgba(148,163,184,.35)]" />
            <div className="absolute top-[68%] right-0 left-0 h-1.5 bg-[rgba(148,163,184,.28)]" />
            <div className="absolute top-0 bottom-0 left-[25%] w-1.5 bg-[rgba(148,163,184,.28)]" />
            <div
              className="absolute h-[3px] w-[58%] origin-left rounded-sm"
              style={{
                left: "18%",
                top: "62%",
                background: "repeating-linear-gradient(90deg,#2563eb,#2563eb 6px,transparent 6px,transparent 11px)",
                transform: "rotate(-24deg)",
              }}
            />
            {mapPins.map((p) => (
              <div
                key={p.label}
                className="absolute flex -translate-x-1/2 -translate-y-full flex-col items-center gap-[3px]"
                style={{ left: p.x, top: p.y, zIndex: p.big ? 5 : 3 }}
              >
                <div
                  className="flex rotate-45 items-center justify-center rounded-[50%_50%_50%_2px] font-bold text-white shadow-[0_3px_8px_rgba(0,0,0,.25)]"
                  style={{ width: p.big ? 30 : 22, height: p.big ? 30 : 22, background: p.color, fontSize: p.big ? 13 : 10 }}
                >
                  {p.glyph}
                </div>
                <span className="translate-y-0.5 rounded-[5px] bg-[var(--surface-card)]/85 px-[5px] py-px text-[9.5px] font-bold whitespace-nowrap text-[var(--text-body)]">
                  {p.label}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-3.5">
            <div className="flex items-center gap-1.5">
              <span className="size-[9px] rounded-full bg-[var(--status-green-dot)]" />
              <span className="text-[11px] font-semibold text-[var(--text-muted)]">{t("Pickup")}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="size-[9px] rounded-full bg-[var(--status-red-dot)]" />
              <span className="text-[11px] font-semibold text-[var(--text-muted)]">{t("Drop")}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="size-[9px] rounded-full bg-[var(--status-blue-dot)]" />
              <span className="text-[11px] font-semibold text-[var(--text-muted)]">{t("Candidate vehicles")}</span>
            </div>
          </div>
          <div className="mt-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] px-3 py-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
            {t("Top match")} <strong>MH-14-QR-9900</strong> {t("sits closest to pickup —")} <strong>2.1 km</strong>, {t("~7 min deadhead.")}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2 p-3.5">
          <div className="mb-1 text-xs text-[var(--text-subtle)]">
            {t("{{count}} candidates evaluated and excluded by the matching engine:", { count: excluded.length })}
          </div>
          {excluded.map((e) => (
            <div key={e.id} className="flex flex-col gap-1 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] px-3 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex size-[18px] flex-shrink-0 items-center justify-center rounded-full bg-[var(--status-red-bg)] text-[var(--status-red-fg)]">
                  <X className="size-3" strokeWidth={2.4} />
                </span>
                <span className="font-mono text-xs font-semibold whitespace-nowrap text-[var(--text-body)]">{e.id}</span>
              </div>
              <div className="pl-[26px] text-xs leading-snug text-[var(--text-muted)]">{e.reason}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
