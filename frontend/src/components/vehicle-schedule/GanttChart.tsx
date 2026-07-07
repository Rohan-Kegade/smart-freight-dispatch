import type { RefObject } from "react"
import { ChevronDown, RotateCw } from "lucide-react"
import { cn } from "@/lib/utils"
import { VehicleTypeIcon } from "@/components/vehicle-master/VehicleTypeIcon"
import { blockColors, scheduleStatusMeta } from "@/lib/schedule-utils"
import type { DayBand, HourTick, RenderSegment, ScheduleGroup, VLine } from "@/hooks/useVehicleSchedule"

interface GanttChartProps {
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
  groups: ScheduleGroup[]
}

function Segment({ seg }: { seg: RenderSegment }) {
  if (seg.kind === "inactive") {
    return (
      <div
        className="absolute top-1 bottom-1 z-[2] flex items-center overflow-hidden rounded-md pl-3"
        style={{ left: seg.left, width: seg.width - 2, background: "repeating-linear-gradient(90deg,#f1f3f6,#f1f3f6 8px,#eaedf1 8px,#eaedf1 16px)" }}
        title="Vehicle inactive"
      >
        <span className="text-[11px] font-semibold text-[#98a2b3]">Inactive — not in matching pool</span>
      </div>
    )
  }

  if (seg.kind === "idle") {
    return (
      <div
        onClick={seg.onClick}
        title={seg.title}
        className="group absolute top-1 bottom-1 z-[2] box-border flex cursor-pointer items-center justify-center overflow-hidden rounded-md border border-dashed border-[#c7e6d2] bg-[#eef8f1] hover:border-[#93d3ac] hover:bg-[#dff2e6]"
        style={{ left: seg.left, width: Math.max(0, seg.width - 2) }}
      >
        {seg.showPlus && <span className="text-[15px] font-bold text-[#4a9968] opacity-0 transition-opacity group-hover:opacity-100">＋</span>}
      </div>
    )
  }

  const col = blockColors[seg.blockKind as keyof typeof blockColors]
  return (
    <div
      onClick={seg.onClick}
      title={seg.title}
      className={cn(
        "absolute top-1 bottom-1 z-[3] box-border flex items-center overflow-hidden rounded-md px-2 transition-[transform,box-shadow] duration-100 hover:-translate-y-px hover:shadow-[0_5px_14px_rgba(16,24,40,.2)]",
        seg.blockKind === "completed" && "opacity-85"
      )}
      style={{
        left: seg.left,
        width: Math.max(4, seg.width - 2),
        background: col.bg,
        boxShadow: seg.delayed ? "inset 0 0 0 1.5px #dc2626, 0 1px 2px rgba(16,24,40,.12)" : "0 1px 2px rgba(16,24,40,.12)",
        borderLeft: seg.delayed ? "4px solid #dc2626" : undefined,
      }}
    >
      {seg.progressPct !== null && (
        <div
          className="absolute top-0 bottom-0 left-0 z-0"
          style={{ width: `${seg.progressPct}%`, background: "#152a68", borderRight: seg.progressPct > 0 && seg.progressPct < 100 ? "2px solid #7ea2ec" : "none" }}
        />
      )}
      {seg.showLabel && (
        <span className="relative z-[1] flex-1 truncate text-[11px] font-bold whitespace-nowrap" style={{ color: col.fg }}>
          {seg.label}
        </span>
      )}
      {seg.recurring && (
        <span
          className="absolute top-[3px] right-1 z-[2] flex"
          style={{ color: seg.blockKind === "transit" || seg.blockKind === "scheduled" ? "rgba(255,255,255,.9)" : "#8a5a08" }}
        >
          <RotateCw className="size-[10px]" strokeWidth={2.6} />
        </span>
      )}
    </div>
  )
}

export function GanttChart({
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
}: GanttChartProps) {
  return (
    <div
      ref={chartRef}
      className="relative overflow-auto rounded-[14px] border border-[#e8ebef] bg-white shadow-[0_1px_2px_rgba(16,24,40,.04)]"
      style={{ maxHeight: "calc(100vh - 260px)" }}
    >
      <div className="relative" style={{ width: totalW, minHeight: 120 }}>
        <div className="sticky top-0 z-30 flex border-b border-[#e3e7ec] bg-white" style={{ height: axisH, width: totalW }}>
          <div
            className="sticky left-0 z-[32] flex flex-shrink-0 items-center justify-between border-r border-[#e6e9ee] bg-white px-3"
            style={{ width: leftW }}
          >
            <span className="text-[11px] font-bold tracking-[.05em] text-[#8b96a5] uppercase">Vehicle</span>
            <span className="text-[11px] font-bold text-[#c3cad4]">{shownCount}</span>
          </div>
          <div className="relative flex-shrink-0" style={{ width: timelineW, height: axisH }}>
            {dayBands.map((d, i) => (
              <div
                key={i}
                className="absolute top-1 flex h-[18px] items-center overflow-hidden pl-2 text-[11px] font-bold whitespace-nowrap text-[#667085]"
                style={{ left: d.left, width: d.width, borderLeft: d.hasBorder ? "1px solid #dfe4ea" : "none" }}
              >
                {d.label}
              </div>
            ))}
            {hourTicks.map((t, i) => (
              <span
                key={i}
                className="absolute top-[25px] font-mono text-[10px] whitespace-nowrap text-[#9aa3af]"
                style={{ left: t.left, transform: i === 0 ? "translateX(2px)" : "translateX(-50%)" }}
              >
                {t.label}
              </span>
            ))}
            {hourTicks.map((t, i) => (
              <div key={`tick-${i}`} className="absolute top-10 h-1.5 w-px bg-[#dfe4ea]" style={{ left: t.left }} />
            ))}
          </div>
        </div>

        {groups.map((g, gi) => (
          <div key={g.type}>
            <div
              className="relative bg-[#eef1f5]"
              style={{ width: totalW, height: 34, borderTop: gi === 0 ? "none" : "1px solid #e3e7ec", borderBottom: "1px solid #e3e7ec" }}
            >
              <div
                onClick={g.toggle}
                className="sticky left-0 z-[22] inline-flex h-[34px] cursor-pointer items-center gap-2 bg-[#eef1f5] px-3"
                style={{ minWidth: leftW }}
              >
                <ChevronDown
                  className={cn("size-[13px] flex-shrink-0 text-[#8b96a5] transition-transform duration-150", !g.open && "-rotate-90")}
                  strokeWidth={2.4}
                />
                <span className="flex flex-shrink-0 text-[#667085]">
                  <VehicleTypeIcon type={g.type} size={16} />
                </span>
                <span className="text-[12.5px] font-bold whitespace-nowrap text-[#344054]">{g.label}</span>
                <span className="rounded-full bg-[#dfe4ea] px-2 py-px text-[11px] font-bold text-[#667085]">{g.count}</span>
              </div>
            </div>

            {g.rows.map((row) => {
              const sm = scheduleStatusMeta[row.status]
              return (
                <div key={row.plate} className="flex border-b border-[#f0f2f5] hover:bg-[#f7f9fb]" style={{ width: totalW, height: rowH }}>
                  <div
                    className="sticky left-0 z-20 flex flex-shrink-0 items-center gap-[9px] border-r border-[#e6e9ee] bg-white px-3"
                    style={{ width: leftW }}
                  >
                    <span className="size-[9px] flex-shrink-0 rounded-full" style={{ background: sm.dot, boxShadow: `0 0 0 3px ${sm.bg}` }} />
                    <div className="min-w-0 flex-1">
                      <div
                        className="truncate font-mono text-xs font-semibold"
                        style={{ color: row.inactive ? "#98a2b3" : "#14171c" }}
                      >
                        {row.plate}
                      </div>
                      <div className="truncate text-[10.5px] text-[#98a2b3]">{row.sub}</div>
                    </div>
                  </div>
                  <div
                    className="relative flex-shrink-0"
                    style={{
                      width: timelineW,
                      height: rowH,
                      background: row.inactive ? "#fafafb" : "#fff",
                      backgroundImage: "linear-gradient(90deg,#eef1f5 1px,transparent 1px)",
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
          <div key={i} className="absolute bottom-0 z-[1] w-px bg-[#e3e7ec]" style={{ top: axisH, left: v.left }} />
        ))}
        {nowVisible && (
          <>
            <div className="absolute bottom-0 z-[14] w-0.5 bg-[#dc2626]" style={{ top: axisH, left: nowLeft }} />
            <div
              className="absolute z-[34] rounded-[5px] bg-[#dc2626] px-1.5 py-0.5 font-mono text-[9.5px] font-bold tracking-[.02em] whitespace-nowrap text-white"
              style={{ top: axisH - 17, left: nowLeft, transform: "translateX(-50%)" }}
            >
              NOW · {nowClock}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
