import { useTranslation } from "react-i18next"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { MatchMap } from "@/components/match-assign/MatchMap"
import type { ExcludedCandidate, MatchRecommendation, PanelTab, RequestSummary } from "@/types/match-assign"

// Mirrors matchService.ts's AVG_SPEED_KMPH heuristic — used only for this panel's rough
// "~N min deadhead" caption, not for any actual scoring.
const AVG_SPEED_KMPH = 32
const MAP_HEIGHT_PX = 440

interface ContextPanelProps {
  tab: PanelTab
  onTabChange: (tab: PanelTab) => void
  excluded: ExcludedCandidate[]
  summary: RequestSummary
  recs: MatchRecommendation[]
}

export function ContextPanel({ tab, onTabChange, excluded, summary, recs }: ContextPanelProps) {
  const { t } = useTranslation("matchAssign")

  const pickup = summary.originLat != null && summary.originLng != null ? { lat: summary.originLat, lng: summary.originLng } : null
  const drop = summary.destLat != null && summary.destLng != null ? { lat: summary.destLat, lng: summary.destLng } : null
  const vehiclesWithCoords = recs.filter((r): r is MatchRecommendation & { lat: number; lng: number } => r.lat != null && r.lng != null)
  const top = vehiclesWithCoords[0]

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
          <MatchMap pickup={pickup} drop={drop} vehicles={vehiclesWithCoords} routeGeometry={summary.routeGeometry} height={MAP_HEIGHT_PX} />
          <div className="mt-3 flex items-center justify-between gap-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] px-3 py-2.5">
            <span className="text-[11px] font-semibold text-[var(--text-muted)]">{t("Total route distance")}</span>
            <span className="text-[13px] font-bold text-[var(--text-heading)]">{summary.distance}</span>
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
          {top && (
            <div className="mt-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] px-3 py-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
              {t("Top match")} <strong>{top.plate}</strong> {t("sits closest to pickup —")} <strong>{Math.round(top.distanceKm)} km</strong>,{" "}
              {t("~{{min}} min deadhead.", { min: Math.round((top.distanceKm / AVG_SPEED_KMPH) * 60) })}
            </div>
          )}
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
