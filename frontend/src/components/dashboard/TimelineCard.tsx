import { ChevronRight } from "lucide-react"
import {
  ganttHourSpan,
  ganttHourStart,
  ganttRows,
} from "@/lib/mock-data/dashboard"
import type { GanttSegmentType } from "@/types/dashboard"

const segColor: Record<GanttSegmentType, string> = {
  idle: "var(--gantt-group-bg)",
  assigned: "#c3d8fb",
  transit: "var(--status-blue-dot)",
  maint:
    "repeating-linear-gradient(45deg,#fbe4b8,#fbe4b8 4px,#f6c877 4px,#f6c877 8px)",
}

const segName: Record<GanttSegmentType, string> = {
  idle: "Idle",
  assigned: "Assigned",
  transit: "In-transit",
  maint: "Maintenance",
}

function fmtHour(h: number) {
  const H = Math.floor(h)
  const M = Math.round((h - H) * 60)
  return `${String(H).padStart(2, "0")}:${String(M).padStart(2, "0")}`
}

const ticks = [6, 9, 12, 15, 18, 21, 24]

interface TimelineCardProps {
  onViewGantt: () => void
  onRowClick: (plate: string) => void
}

export function TimelineCard({ onViewGantt, onRowClick }: TimelineCardProps) {
  return (
    <div className="flex flex-col rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4.5 shadow-[0_1px_2px_rgba(16,24,40,.04)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="m-0 text-[15px] font-bold tracking-tight">
            Today's Timeline Snapshot
          </h2>
          <p className="mt-[3px] mb-0 text-[12.5px] text-[var(--text-subtle)]">
            Fleet utilization · next 18 hours
          </p>
        </div>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault()
            onViewGantt()
          }}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold whitespace-nowrap text-[var(--status-blue-dot)]"
        >
          View Full Gantt
          <ChevronRight className="size-[13px]" strokeWidth={2.2} />
        </a>
      </div>

      <div className="mt-3.5 flex flex-wrap gap-3.5">
        {(Object.keys(segName) as GanttSegmentType[]).map((type) => (
          <div key={type} className="flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--text-muted)]">
            <span
              className="h-[9px] w-3 rounded-sm"
              style={{ background: segColor[type] }}
            />
            {segName[type]}
          </div>
        ))}
      </div>

      <div className="relative ml-24 mt-4 mb-0.5 h-4">
        {ticks.map((h) => (
          <span
            key={h}
            className="absolute top-0 font-mono text-[10px] text-[var(--text-subtle)]"
            style={{
              left: `${((h - ganttHourStart) / ganttHourSpan) * 100}%`,
              transform:
                h === ganttHourStart
                  ? "translateX(0)"
                  : h === ganttHourStart + ganttHourSpan
                    ? "translateX(-100%)"
                    : "translateX(-50%)",
            }}
          >
            {String(h).padStart(2, "0")}:00
          </span>
        ))}
      </div>

      <div className="flex flex-col gap-1.5">
        {ganttRows.map((row) => (
          <div
            key={row.plate}
            onClick={() => onRowClick(row.plate)}
            className="flex cursor-pointer items-center gap-2.5 rounded-md p-0.5 hover:bg-[var(--gantt-row-hover)]"
          >
            <div className="w-[86px] flex-shrink-0 overflow-hidden">
              <div className="truncate font-mono text-[11px] font-medium text-[var(--text-body)]">
                {row.plate}
              </div>
              <div className="truncate text-[10px] text-[var(--text-subtle)]">{row.vehicleType}</div>
            </div>
            <div
              className="relative h-[26px] flex-1 overflow-hidden rounded-[5px] bg-[var(--surface-page)]"
              style={{
                backgroundImage: "linear-gradient(90deg,#e6e9ee 1px,transparent 1px)",
                backgroundSize: "16.6667% 100%",
              }}
            >
              {row.segments.map((seg, i) => {
                const left = ((seg.start - ganttHourStart) / ganttHourSpan) * 100
                const width = ((seg.end - seg.start) / ganttHourSpan) * 100
                return (
                  <div
                    key={i}
                    title={`${segName[seg.type]}  ${fmtHour(seg.start)}–${fmtHour(seg.end)}`}
                    className="absolute top-[3px] bottom-[3px] rounded-[3px]"
                    style={{
                      left: `${left}%`,
                      width: `calc(${width}% - 2px)`,
                      background: segColor[seg.type],
                    }}
                  />
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
