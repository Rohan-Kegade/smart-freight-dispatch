import type { RefObject } from "react"
import { ChevronDown, RotateCw } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { driverBlockColors, driverStatusMeta } from "@/lib/driver-schedule-utils"
import type { DriverGroup, DriverRenderSegment } from "@/hooks/useDriverSchedule"
import type { DayBand, HourTick, VLine } from "@/types/timeline"

interface DriverGanttChartProps {
  chartRef: RefObject<HTMLDivElement | null>
  leftW: number
  timelineW: number
  totalW: number
  axisH: number
  rowH: number
  gridPx: number
  shownCount: number
  dayBands: DayBand[]
  hourTicks: HourTick[]
  vlines: VLine[]
  nowVisible: boolean
  nowLeft: number
  nowClock: string
  groups: DriverGroup[]
}

function Segment({ seg }: { seg: DriverRenderSegment }) {
  const { t } = useTranslation("drivers")
  if (seg.kind === "inactive") {
    return (
      <div
        className="absolute top-1 bottom-1 z-[2] flex items-center overflow-hidden rounded-md pl-3"
        style={{ left: seg.left, width: seg.width - 2, background: "repeating-linear-gradient(90deg,var(--gantt-inactive-stripe-a),var(--gantt-inactive-stripe-a) 8px,var(--gantt-inactive-stripe-b) 8px,var(--gantt-inactive-stripe-b) 16px)" }}
        title={t("Driver inactive")}
      >
        <span className="text-[11px] font-semibold text-[var(--text-subtle)]">{t("Inactive — not in scheduling pool")}</span>
      </div>
    )
  }

  if (seg.kind === "idle") {
    return (
      <div
        onClick={seg.onClick}
        title={seg.title}
        className="group absolute top-1 bottom-1 z-[2] box-border flex cursor-pointer items-center justify-center overflow-hidden rounded-md border border-dashed border-[var(--gantt-idle-border)] bg-[var(--gantt-idle-bg)] hover:border-[var(--gantt-idle-border-hover)] hover:bg-[var(--gantt-idle-bg-hover)]"
        style={{ left: seg.left, width: Math.max(0, seg.width - 2) }}
      >
        {seg.showPlus && <span className="text-[15px] font-bold text-[var(--gantt-idle-icon)] opacity-0 transition-opacity group-hover:opacity-100">＋</span>}
      </div>
    )
  }

  const col = driverBlockColors[seg.blockKind as keyof typeof driverBlockColors]
  const isLeave = seg.blockKind === "leave"
  return (
    <div
      onClick={seg.onClick}
      title={seg.title}
      className={cn(
        "absolute top-1 bottom-1 z-[3] box-border flex items-center overflow-hidden rounded-md px-2 transition-[transform,box-shadow] duration-100 hover:-translate-y-px hover:shadow-[0_5px_14px_rgba(16,24,40,.2)]",
        seg.blockKind === "completed" && "opacity-85",
        isLeave && "border border-dashed border-[var(--status-grey-light-dot)]"
      )}
      style={{
        left: seg.left,
        width: Math.max(4, seg.width - 2),
        background: col.bg,
        justifyContent: isLeave || seg.blockKind === "rest" ? "center" : "flex-start",
        boxShadow: seg.delayed ? "inset 0 0 0 1.5px var(--status-red-dot), 0 1px 2px rgba(16,24,40,.12)" : "0 1px 2px rgba(16,24,40,.12)",
        borderLeft: seg.delayed ? "4px solid var(--status-red-dot)" : undefined,
      }}
    >
      {seg.progressPct !== null && (
        <div
          className="absolute top-0 bottom-0 left-0 z-0"
          style={{ width: `${seg.progressPct}%`, background: "var(--gantt-block-progress-fill)", borderRight: seg.progressPct > 0 && seg.progressPct < 100 ? "2px solid var(--gantt-block-progress-divider)" : "none" }}
        />
      )}
      {seg.showLabel && (
        <span className="relative z-[1] flex-1 truncate text-center text-[11px] font-bold whitespace-nowrap" style={{ color: col.fg, textAlign: isLeave || seg.blockKind === "rest" ? "center" : "left" }}>
          {seg.label}
        </span>
      )}
      {seg.recurring && (
        <span className="absolute top-[3px] right-1 z-[2] flex" style={{ color: seg.blockKind === "onduty" || seg.blockKind === "scheduled" ? "rgba(255,255,255,.9)" : "var(--gantt-block-rest-fg)" }}>
          <RotateCw className="size-[10px]" strokeWidth={2.6} />
        </span>
      )}
    </div>
  )
}

export function DriverGanttChart({
  chartRef,
  leftW,
  timelineW,
  totalW,
  axisH,
  rowH,
  gridPx,
  shownCount,
  dayBands,
  hourTicks,
  vlines,
  nowVisible,
  nowLeft,
  nowClock,
  groups,
}: DriverGanttChartProps) {
  const { t } = useTranslation("drivers")
  const fillW = `max(${totalW}px, 100%)`
  const fillTimelineW = `max(${timelineW}px, calc(100% - ${leftW}px))`

  return (
    <div
      ref={chartRef}
      className="relative overflow-auto rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[0_1px_2px_rgba(16,24,40,.04)]"
      style={{ maxHeight: "calc(100vh - 260px)" }}
    >
      <div className="relative" style={{ width: fillW, minHeight: 120 }}>
        <div className="sticky top-0 z-30 flex border-b border-[var(--border-subtle)] bg-[var(--surface-card)]" style={{ height: axisH, width: fillW }}>
          <div
            className="sticky left-0 z-[32] flex flex-shrink-0 items-center justify-between border-r border-[var(--border-subtle)] bg-[var(--surface-card)] px-3"
            style={{ width: leftW }}
          >
            <span className="text-[11px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Driver")}</span>
            <span className="text-[11px] font-bold text-[var(--status-grey-light-dot)]">{shownCount}</span>
          </div>
          <div className="relative flex-shrink-0" style={{ width: fillTimelineW, height: axisH }}>
            {dayBands.map((d, i) => (
              <div
                key={i}
                className="absolute top-1 flex h-[18px] items-center overflow-hidden pl-2 text-[11px] font-bold whitespace-nowrap text-[var(--text-muted)]"
                style={{ left: d.left, width: d.width, borderLeft: d.hasBorder ? "1px solid var(--border-subtle)" : "none" }}
              >
                {d.label}
              </div>
            ))}
            {hourTicks.map((t, i) => (
              <span
                key={i}
                className="absolute top-[25px] font-mono text-[10px] whitespace-nowrap text-[var(--text-subtle)]"
                style={{ left: t.left, transform: i === 0 ? "translateX(2px)" : "translateX(-50%)" }}
              >
                {t.label}
              </span>
            ))}
            {hourTicks.map((t, i) => (
              <div key={`tick-${i}`} className="absolute top-10 h-1.5 w-px bg-[var(--border-subtle)]" style={{ left: t.left }} />
            ))}
          </div>
        </div>

        {groups.map((g, gi) => (
          <div key={g.key}>
            <div
              className="relative bg-[var(--gantt-group-bg)]"
              style={{ width: fillW, height: 34, borderTop: gi === 0 ? "none" : "1px solid var(--border-subtle)", borderBottom: "1px solid var(--border-subtle)" }}
            >
              <div onClick={g.toggle} className="sticky left-0 z-[22] inline-flex h-[34px] cursor-pointer items-center gap-2 bg-[var(--gantt-group-bg)] px-3" style={{ minWidth: leftW }}>
                <ChevronDown
                  className={cn("size-[13px] flex-shrink-0 text-[var(--text-subtle)] transition-transform duration-150", !g.open && "-rotate-90")}
                  strokeWidth={2.4}
                />
                <span className="text-[12.5px] font-bold whitespace-nowrap text-[var(--text-body)]">{t(g.label)}</span>
                <span className="rounded-full bg-[var(--border-subtle)] px-2 py-px text-[11px] font-bold text-[var(--text-muted)]">{g.count}</span>
              </div>
            </div>

            {g.rows.map((row) => {
              const sm = driverStatusMeta[row.status]
              return (
                <div
                  key={row.id}
                  className="flex border-b border-[var(--border-subtle)] hover:bg-[var(--gantt-row-hover)]"
                  style={{ width: fillW, height: rowH, background: row.warnRow ? "var(--gantt-warn-row)" : undefined }}
                >
                  <div
                    className="sticky left-0 z-20 flex flex-shrink-0 items-center gap-[9px] border-r border-[var(--border-subtle)] px-3"
                    style={{ width: leftW, background: row.warnRow ? "var(--gantt-warn-row)" : "var(--surface-card)" }}
                  >
                    <div
                      className="relative flex size-[26px] flex-shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                      style={{ background: row.color }}
                    >
                      {row.initials}
                      <span className="absolute -right-px -bottom-px size-2 rounded-full border-2 border-white" style={{ background: sm.dot }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] font-bold text-[var(--text-heading)]">{row.name}</div>
                      <div className="mt-[3px] flex items-center gap-[5px]">
                        <div className="h-1 w-11 flex-shrink-0 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                          <span
                            className="block h-full rounded-full"
                            style={{ width: `${row.dutyPct}%`, background: row.warnRow ? "var(--status-amber-dot)" : "var(--status-blue-dot)" }}
                          />
                        </div>
                        <span className={cn("font-mono text-[9.5px] whitespace-nowrap", row.warnRow ? "font-bold text-[var(--status-amber-fg)]" : "text-[var(--text-subtle)]")}>
                          {row.dutyHours.toFixed(1)}/10h
                        </span>
                      </div>
                    </div>
                  </div>
                  <div
                    className="relative flex-shrink-0"
                    style={{
                      width: fillTimelineW,
                      height: rowH,
                      background: row.inactive ? "var(--gantt-row-inactive)" : row.warnRow ? "var(--gantt-warn-row)" : "var(--gantt-row-default-driver)",
                      backgroundImage: "linear-gradient(90deg,var(--gantt-grid-line) 1px,transparent 1px)",
                      backgroundSize: `${gridPx}px 100%`,
                    }}
                  >
                    {row.segments.map((seg, i) => (
                      <Segment key={i} seg={seg} />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        ))}

        {vlines.map((v, i) => (
          <div key={i} className="absolute bottom-0 z-[1] w-px bg-[var(--border-subtle)]" style={{ top: axisH, left: v.left }} />
        ))}
        {nowVisible && (
          <>
            <div className="absolute bottom-0 z-[14] w-0.5 bg-[var(--status-red-dot)]" style={{ top: axisH, left: nowLeft }} />
            <div
              className="absolute z-[34] rounded-[5px] bg-[var(--status-red-dot)] px-1.5 py-0.5 font-mono text-[9.5px] font-bold tracking-[.02em] whitespace-nowrap text-white"
              style={{ top: axisH - 17, left: nowLeft, transform: "translateX(-50%)" }}
            >
              {t("NOW")} · {nowClock}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
