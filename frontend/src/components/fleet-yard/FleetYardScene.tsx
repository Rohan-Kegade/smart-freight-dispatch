import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactElement } from "react"
import { useTranslation } from "react-i18next"
import {
  CAB_VISUAL,
  HOME_GRID,
  ISO_UX,
  ISO_VX,
  MAINT_GRID,
  PARK_GRID,
  REST_GRID,
  ROAD_POINTS,
  SCENE_VIEWBOX,
  VEHICLE_TYPE_VISUALS,
  buildIsoBox,
  gridPanelBounds,
  gridSlots,
  isoDiamond,
  pointsToStr,
  vAdd,
  vLerp,
  vehicleBoxOrigin,
  type Point,
} from "@/lib/fleetYardLayout"
import { statusMeta, typeLabels } from "@/lib/vehicle-utils"
import type { UseFleetYard } from "@/hooks/useFleetYard"
import type { YardDriver, YardVehicle } from "@/types/fleet-yard"

interface FleetYardSceneProps {
  fy: UseFleetYard
}

/** Small floating label above a hovered vehicle/driver — a quick-glance reg no/name (+ trip detail for
 *  on-road vehicles), distinct from the click popover's full detail. */
function hoverLabel(lines: string[], topY: number): ReactElement {
  const width = Math.max(50, Math.max(...lines.map((l) => l.length)) * 6.1 + 18)
  const lineHeight = 14
  const height = lines.length * lineHeight + 8
  const boxTop = topY - height - 6
  return (
    <g key="hover-label" style={{ pointerEvents: "none" }}>
      <rect x={-width / 2} y={boxTop} width={width} height={height} rx={5} fill="var(--pill-dark-bg)" opacity={0.96} />
      {lines.map((line, i) => (
        <text
          key={i}
          x={0}
          y={boxTop + 8 + i * lineHeight + 4}
          textAnchor="middle"
          fontFamily="monospace"
          fontSize={10.5}
          fontWeight={i === 0 ? 700 : 500}
          fill="var(--pill-dark-fg)"
        >
          {line}
        </text>
      ))}
    </g>
  )
}

function driverHoverLines(d: YardDriver, linkedVehicle: YardVehicle | null | undefined): string[] {
  const lines = [d.name]
  if (linkedVehicle?.zone === "road") {
    if (linkedVehicle.route) lines.push(linkedVehicle.route)
    if (linkedVehicle.eta) lines.push((linkedVehicle.delayed ? "⚠ " : "") + linkedVehicle.eta)
  }
  return lines
}

/** A small flat "bed" glyph marking the rest-room bay where idle drivers wait between trips. */
function RestRoomIcon({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`} opacity={0.8}>
      <rect x={0} y={6} width={30} height={13} rx={3} fill="var(--status-grey-bg)" stroke="var(--border-default)" strokeWidth={1} />
      <rect x={2} y={2} width={10} height={8} rx={2.5} fill="var(--surface-card)" stroke="var(--border-default)" strokeWidth={1} />
      <line x1={0} y1={19} x2={0} y2={23} stroke="var(--border-default)" strokeWidth={1.5} />
      <line x1={30} y1={19} x2={30} y2={23} stroke="var(--border-default)" strokeWidth={1.5} />
    </g>
  )
}

/** A small flat house silhouette marking the bay where on-leave drivers are shown at home. */
function HouseIcon({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`} opacity={0.8}>
      <polygon points="14,0 28,12 0,12" fill="var(--status-amber-dot)" stroke="var(--status-amber-fg)" strokeWidth={1} />
      <rect x={2} y={12} width={24} height={17} fill="var(--surface-card)" stroke="var(--border-default)" strokeWidth={1} />
      <rect x={12} y={19} width={6} height={10} fill="var(--border-default)" />
    </g>
  )
}

function BaySlots({ slots, tint }: { slots: Point[]; tint: string }) {
  return (
    <>
      {slots.map((s, i) => (
        <polygon key={i} points={pointsToStr(isoDiamond(s, 64, 40))} fill={tint} stroke="var(--border-default)" strokeWidth={1.2} strokeDasharray="5 5" />
      ))}
    </>
  )
}

function vehicleShape(v: YardVehicle, fy: UseFleetYard, tf: (key: string) => string): ReactElement {
  const visual = VEHICLE_TYPE_VISUALS[v.type]
  const pos = fy.getVehiclePosition(v)
  const visible = fy.isVehicleVisible(v)
  const hover = fy.hoverId === v.id
  const totalLength = visual.cabLength + visual.length
  const origin = vehicleBoxOrigin(visual)
  const cargo = buildIsoBox(origin, visual.length, visual.width, visual.height)

  const parts: ReactElement[] = [
    <ellipse key="sh" cx={2} cy={visual.height * 0.5 + 9} rx={totalLength * 0.5 + 10} ry={9} fill="rgba(15,15,15,0.2)" />,
    <polygon key="cg-r" points={pointsToStr(cargo.right)} fill={visual.right} stroke="rgba(0,0,0,0.1)" strokeWidth={0.5} />,
    <polygon key="cg-l" points={pointsToStr(cargo.left)} fill={visual.left} stroke="rgba(0,0,0,0.1)" strokeWidth={0.5} />,
    <polygon key="cg-t" points={pointsToStr(cargo.top)} fill={visual.top} stroke="rgba(0,0,0,0.1)" strokeWidth={0.5} />,
  ]

  if (v.type === "container") {
    for (let i = 1; i <= 5; i++) {
      const p1 = vLerp(cargo.B, cargo.C, i / 6)
      parts.push(<line key={`cor${i}`} x1={p1.x} y1={p1.y} x2={p1.x} y2={p1.y + visual.height} stroke="rgba(0,0,0,0.28)" strokeWidth={1} />)
    }
  } else if (v.type === "reefer") {
    const cen = { x: (cargo.D.x + cargo.C.x) / 2, y: (cargo.D.y + cargo.C.y) / 2 + visual.height * 0.5 }
    parts.push(<rect key="unit" x={cen.x - 4} y={cen.y - visual.height * 0.6} width={8} height={6} rx={1} fill="#eef6fb" stroke="#7a9cba" strokeWidth={0.6} />)
  } else if (v.type === "flatbed") {
    for (let i = 0; i <= 3; i++) {
      const p1 = vLerp(cargo.D, cargo.C, i / 3)
      parts.push(<rect key={`st${i}`} x={p1.x - 1} y={p1.y - 9} width={2} height={10} rx={1} fill={visual.right} />)
    }
  }

  if (visual.cabLength > 0) {
    const cabTop = vAdd(origin, { x: ISO_UX.x * visual.length, y: ISO_UX.y * visual.length + (visual.height - visual.cabHeight) })
    const cab = buildIsoBox(cabTop, visual.cabLength, visual.width, visual.cabHeight)
    parts.push(<polygon key="cb-r" points={pointsToStr(cab.right)} fill={CAB_VISUAL.right} />)
    parts.push(<polygon key="cb-l" points={pointsToStr(cab.left)} fill={CAB_VISUAL.left} />)
    parts.push(<polygon key="cb-t" points={pointsToStr(cab.top)} fill={CAB_VISUAL.top} />)
    const wsA = vLerp(cab.B, cab.C, 0.15)
    const wsB = vLerp(cab.B, cab.C, 0.85)
    parts.push(
      <polygon
        key="ws"
        points={pointsToStr([wsA, wsB, { x: wsB.x, y: wsB.y + visual.cabHeight * 0.55 }, { x: wsA.x, y: wsA.y + visual.cabHeight * 0.55 }])}
        fill="#28323b"
        opacity={0.85}
      />
    )
  } else {
    const gA = vLerp(cargo.B, cargo.C, 0.15)
    const gB = vLerp(cargo.B, cargo.C, 0.85)
    parts.push(
      <polygon key="vws" points={pointsToStr([gA, gB, { x: gB.x, y: gB.y + visual.height * 0.4 }, { x: gA.x, y: gA.y + visual.height * 0.4 }])} fill="#28323b" opacity={0.85} />
    )
  }

  const nB = vAdd(origin, { x: ISO_VX.x * visual.width, y: ISO_VX.y * visual.width + visual.height })
  const nF = vAdd(origin, { x: ISO_UX.x * totalLength + ISO_VX.x * visual.width, y: ISO_UX.y * totalLength + ISO_VX.y * visual.width + visual.height })
  const wheelFracs = v.type === "mini" || v.type === "van" ? [0.2, 0.82] : [0.12, 0.5, 0.88]
  wheelFracs.forEach((f, i) => {
    const c = vLerp(nB, nF, f)
    parts.push(<ellipse key={`w${i}`} cx={c.x} cy={c.y + 1.5} rx={5} ry={5.6} fill="#181a1e" />)
    parts.push(<circle key={`hub${i}`} cx={c.x} cy={c.y + 1.5} r={1.6} fill="#8a92a0" />)
  })

  if (v.delayed) {
    parts.push(<circle key="ring" cx={0} cy={-visual.height - 20} r={10} fill="none" stroke="var(--status-amber-dot)" strokeWidth={2} opacity={0.6} />)
    parts.push(
      <path key="tri" d="M0,-8 L7,5.5 L-7,5.5 Z" transform={`translate(0, ${-visual.height - 30})`} fill="var(--status-amber-dot)" stroke="#7a4f12" strokeWidth={1} strokeLinejoin="round" />
    )
  }

  if (hover) {
    const lines = [`${v.regNo} · ${tf(typeLabels[v.type])}`]
    if (v.zone === "road") {
      if (v.route) lines.push(v.route)
      if (v.eta) lines.push((v.delayed ? "⚠ " : "") + v.eta)
    }
    parts.push(hoverLabel(lines, -visual.height - (v.delayed ? 34 : 14)))
  }

  const style: CSSProperties = {
    transform: `translate(${pos.x.toFixed(1)}px, ${(pos.y - (hover ? 7 : 0)).toFixed(1)}px)`,
    transition: fy.drag?.id === v.id ? "none" : "transform 130ms cubic-bezier(.34,1.3,.5,1)",
    cursor: v.status === "inactive" ? "default" : "grab",
    opacity: visible ? 1 : 0.12,
    pointerEvents: visible ? "auto" : "none",
    filter: hover ? "drop-shadow(0 6px 8px rgba(15,15,15,.28))" : "none",
  }

  return (
    <g
      key={v.id}
      style={style}
      onPointerDown={(e: ReactPointerEvent) => fy.onPointerDownVehicle(e, v)}
      onPointerEnter={() => fy.setHoverId(v.id)}
      onPointerLeave={() => fy.setHoverId((h: string | null) => (h === v.id ? null : h))}
    >
      <rect x={-totalLength * 0.66} y={-visual.height - 18} width={totalLength * 1.32} height={visual.height + 52} fill="transparent" />
      {parts}
    </g>
  )
}

function driverShape(d: YardDriver, fy: UseFleetYard): ReactElement {
  const pos = fy.getDriverPosition(d)
  const hover = fy.hoverId === d.id
  const linkedVehicle = d.vehicleId ? fy.vehicles.find((v) => v.id === d.vehicleId) : null
  const visible = linkedVehicle ? fy.isVehicleVisible(linkedVehicle) : true

  const style: CSSProperties = {
    transform: `translate(${pos.x.toFixed(1)}px, ${(pos.y - (hover ? 7 : 0)).toFixed(1)}px) scale(${hover ? 0.95 : 0.85})`,
    transition: fy.drag?.id === d.id ? "none" : "transform 120ms cubic-bezier(.34,1.3,.5,1)",
    cursor: "grab",
    opacity: visible ? 1 : 0.12,
    pointerEvents: visible ? "auto" : "none",
    filter: hover ? "drop-shadow(0 5px 6px rgba(15,15,15,.3))" : "none",
  }

  return (
    <g
      key={d.id}
      style={style}
      onPointerDown={(e: ReactPointerEvent) => fy.onPointerDownDriver(e, d)}
      onPointerEnter={() => fy.setHoverId(d.id)}
      onPointerLeave={() => fy.setHoverId((h: string | null) => (h === d.id ? null : h))}
    >
      <rect x={-11} y={-36} width={22} height={42} fill="transparent" />
      <ellipse cx={0} cy={2} rx={8} ry={3} fill="rgba(15,15,15,0.2)" />
      <rect x={-4.5} y={-10} width={9} height={10} rx={1.5} fill="#37414c" />
      <rect x={-6.5} y={-24} width={13} height={15} rx={3.5} fill="var(--status-amber-dot)" stroke="#b9791b" strokeWidth={1} />
      <rect x={-6.5} y={-18.5} width={13} height={2.6} fill="#f7f2e6" opacity={0.9} />
      <circle cx={0} cy={-29} r={5} fill="#e7c9a3" stroke="#c9a678" strokeWidth={0.8} />
      {hover && hoverLabel(driverHoverLines(d, linkedVehicle), -34)}
    </g>
  )
}

export function FleetYardScene({ fy }: FleetYardSceneProps) {
  const { t } = useTranslation("fleetYard")
  const { t: tf } = useTranslation("fleet")

  const parkGrid = gridSlots(fy.vehicles.filter((v) => v.zone === "parked").length, PARK_GRID)
  const maintGrid = gridSlots(fy.vehicles.filter((v) => v.zone === "maintenance").length, MAINT_GRID)
  // Mirrors useFleetYard's load() placement rule: on-leave drivers go home, everyone else off
  // the road (idle, or onduty with no active trip) waits in the rest room.
  const restCount = fy.drivers.filter((d) => {
    if (d.status === "onleave") return false
    const linkedVehicle = d.vehicleId ? fy.vehicles.find((v) => v.id === d.vehicleId) : null
    return !(d.status === "onduty" && linkedVehicle?.zone === "road")
  }).length
  const homeCount = fy.drivers.filter((d) => d.status === "onleave").length
  const restGrid = gridSlots(restCount, REST_GRID)
  const homeGrid = gridSlots(homeCount, HOME_GRID)
  const parkPanel = gridPanelBounds(parkGrid)
  const maintPanel = gridPanelBounds(maintGrid)
  const restPanel = gridPanelBounds(restGrid)
  const homePanel = gridPanelBounds(homeGrid)
  const roadPointsStr = pointsToStr(ROAD_POINTS)

  const items: { y: number; el: ReactElement }[] = []
  for (const v of fy.vehicles) items.push({ y: fy.getVehiclePosition(v).y, el: vehicleShape(v, fy, tf) })
  for (const d of fy.drivers) items.push({ y: fy.getDriverPosition(d).y + 40, el: driverShape(d, fy) })
  items.sort((a, b) => a.y - b.y)

  const popover = fy.popover
  let popoverContent: {
    title: string
    lines: string[]
    cancelLabel: string
    confirmLabel: string | null
    confirmColor: string
    onConfirm: () => void
  } | null = null

  if (popover) {
    if (popover.kind === "info") {
      if (popover.entityKind === "vehicle") {
        const v = fy.vehicles.find((x) => x.id === popover.id)
        if (v) {
          const lines = [`${t("Type")} — ${tf(typeLabels[v.type])}`, `${t("Driver")} — ${v.driverName ?? t("Unassigned")}`, `${t("Status")} — ${tf(statusMeta[v.status].label)}`]
          if (v.zone === "road") {
            if (v.route) lines.push(`${t("Route")} — ${v.route}`)
            if (v.eta) lines.push((v.delayed ? "⚠ " : "") + v.eta)
          } else if (v.zone === "maintenance") {
            lines.push(t("In for service"))
          } else if (v.status === "inactive") {
            lines.push(t("Out of service"))
          } else {
            lines.push(t("Ready to dispatch"))
          }
          popoverContent = { title: v.regNo, lines, cancelLabel: t("Close"), confirmLabel: null, confirmColor: "", onConfirm: () => {} }
        }
      } else {
        const d = fy.drivers.find((x) => x.id === popover.id)
        if (d) {
          const linkedVehicle = d.vehicleId ? fy.vehicles.find((v) => v.id === d.vehicleId) : null
          const lines = [`${t("Vehicle")} — ${linkedVehicle ? linkedVehicle.regNo : "—"}`, `${t("Assignment")} — ${linkedVehicle ? tf(statusMeta[linkedVehicle.status].label) : t("Off duty")}`]
          if (linkedVehicle?.zone === "road") {
            if (linkedVehicle.route) lines.push(`${t("Route")} — ${linkedVehicle.route}`)
            if (linkedVehicle.eta) lines.push((linkedVehicle.delayed ? "⚠ " : "") + linkedVehicle.eta)
          }
          popoverContent = { title: d.name, lines, cancelLabel: t("Close"), confirmLabel: null, confirmColor: "", onConfirm: () => {} }
        }
      }
    } else if (popover.kind === "assign") {
      const v = fy.vehicles.find((x) => x.id === popover.id)
      if (v) {
        popoverContent = {
          title: t("Dispatch this vehicle?"),
          lines: [`${v.regNo}  ·  ${tf(typeLabels[v.type])}`, v.driverName ? t("Send to the road with {{name}}", { name: v.driverName }) : t("Send to the road")],
          cancelLabel: t("Cancel"),
          confirmLabel: t("Dispatch"),
          confirmColor: "var(--status-blue-dot)",
          onConfirm: () => void fy.confirmPopover(),
        }
      }
    } else if (popover.kind === "return") {
      const v = fy.vehicles.find((x) => x.id === popover.id)
      if (v) {
        popoverContent = {
          title: t("Mark as returned?"),
          lines: [`${v.regNo}  ·  ${tf(typeLabels[v.type])}`, t("Return to a parking bay")],
          cancelLabel: t("Cancel"),
          confirmLabel: t("Return"),
          confirmColor: "var(--status-green-dot)",
          onConfirm: () => void fy.confirmPopover(),
        }
      }
    }
  }

  return (
    <div className="relative h-full w-full">
      <svg
        ref={fy.svgRef}
        // Crops the blank ground margin the full 0,0 origin would otherwise leave above/left of the
        // maintenance bay (the topmost-leftmost drawn panel) — the position math in useFleetYard and
        // the panel/grid constants below are untouched, only the visible window onto the canvas shrinks.
        viewBox={`70 45 ${SCENE_VIEWBOX.width - 70} ${SCENE_VIEWBOX.height - 45}`}
        className="block h-full w-full touch-none select-none overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--surface-page)] shadow-[inset_0_8px_22px_rgba(0,0,0,.08)]"
        preserveAspectRatio="xMidYMid meet"
        onPointerDown={() => fy.closePopover()}
      >
        <defs>
          <linearGradient id="fy-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--surface-page)" />
            <stop offset="100%" stopColor="var(--surface-card)" />
          </linearGradient>
          <linearGradient id="fy-road" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a2f38" />
            <stop offset="100%" stopColor="#181b21" />
          </linearGradient>
        </defs>

        <rect x={0} y={0} width={SCENE_VIEWBOX.width} height={SCENE_VIEWBOX.height} fill="url(#fy-ground)" />

        <g>
          <rect
            x={parkPanel.x}
            y={parkPanel.y}
            width={parkPanel.width}
            height={parkPanel.height}
            rx={14}
            fill="var(--surface-card)"
            stroke="var(--border-default)"
            strokeWidth={1.5}
            strokeDasharray="2 6"
            opacity={0.7}
          />
          <text x={parkPanel.x + 20} y={parkPanel.y + 26} fontFamily="monospace" fontSize={12} letterSpacing={2} fill="var(--text-subtle)">
            {t("PARKING BAYS")}
          </text>
          <BaySlots slots={parkGrid.slots} tint="rgba(148,163,184,0.12)" />
        </g>

        <g>
          <rect
            x={maintPanel.x}
            y={maintPanel.y}
            width={maintPanel.width}
            height={maintPanel.height}
            rx={14}
            fill="var(--status-amber-bg)"
            stroke="var(--border-default)"
            strokeWidth={1.5}
            opacity={0.55}
          />
          <text x={maintPanel.x + 20} y={maintPanel.y + 26} fontFamily="monospace" fontSize={12} letterSpacing={2} fill="var(--status-amber-fg)">
            {t("MAINTENANCE")}
          </text>
          <BaySlots slots={maintGrid.slots} tint="rgba(217,119,6,0.1)" />
        </g>

        <g>
          <rect
            x={restPanel.x}
            y={restPanel.y}
            width={restPanel.width}
            height={restPanel.height}
            rx={14}
            fill="var(--surface-sidebar)"
            stroke="var(--border-default)"
            strokeWidth={1.5}
            strokeDasharray="2 6"
            opacity={0.75}
          />
          <text x={restPanel.x + 20} y={restPanel.y + 24} fontFamily="monospace" fontSize={12} letterSpacing={2} fill="var(--text-subtle)">
            {t("REST ROOM")}
          </text>
          <RestRoomIcon x={restPanel.x + restPanel.width - 46} y={restPanel.y + 6} />
        </g>

        <g>
          <rect
            x={homePanel.x}
            y={homePanel.y}
            width={homePanel.width}
            height={homePanel.height}
            rx={14}
            fill="var(--status-amber-bg)"
            stroke="var(--border-default)"
            strokeWidth={1.5}
            strokeDasharray="2 6"
            opacity={0.5}
          />
          <text x={homePanel.x + 20} y={homePanel.y + 24} fontFamily="monospace" fontSize={12} letterSpacing={2} fill="var(--status-amber-fg)">
            {t("HOME")}
          </text>
          <HouseIcon x={homePanel.x + homePanel.width - 42} y={homePanel.y + 4} />
        </g>

        <g>
          <polyline points={roadPointsStr} fill="none" stroke="#12151b" strokeWidth={76} strokeLinecap="round" strokeLinejoin="round" opacity={0.4} />
          <polyline points={roadPointsStr} fill="none" stroke="url(#fy-road)" strokeWidth={66} strokeLinecap="round" strokeLinejoin="round" />
          <polyline points={roadPointsStr} fill="none" stroke="var(--status-amber-dot)" strokeWidth={3} strokeDasharray="20 18" strokeLinecap="round" opacity={0.85} />
          <text x={74} y={592} fontFamily="monospace" fontSize={12} letterSpacing={2} fill="#e9e4d8">
            {t("ON THE ROAD →")}
          </text>
        </g>

        <g>{items.map((i) => i.el)}</g>
      </svg>

      {popoverContent && popover && (
        <div
          className="absolute z-30 min-w-[210px] max-w-[280px] rounded-xl border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-[15px] shadow-[0_16px_36px_rgba(0,0,0,.25)]"
          style={{ left: popover.px, top: popover.py, transform: "translate(-50%, calc(-100% - 16px))" }}
        >
          <div className="mb-2 text-[14.5px] font-bold tracking-tight text-[var(--text-heading)]">{popoverContent.title}</div>
          <div className="mb-3.5 flex flex-col gap-1">
            {popoverContent.lines.map((ln, i) => (
              <div key={i} className="font-mono text-[11.5px] leading-relaxed text-[var(--text-body)]">
                {ln}
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={fy.closePopover}
              className="rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-page)] px-3.5 py-[7px] text-[12.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-card)]"
            >
              {popoverContent.cancelLabel}
            </button>
            {popoverContent.confirmLabel && (
              <button
                onClick={popoverContent.onConfirm}
                disabled={fy.busy}
                className="rounded-[8px] border-none px-3.5 py-[7px] text-[12.5px] font-bold text-white disabled:opacity-60"
                style={{ background: popoverContent.confirmColor }}
              >
                {popoverContent.confirmLabel}
              </button>
            )}
          </div>
          <div
            className="absolute bottom-[-7px] left-1/2 size-3.5 -translate-x-1/2 rotate-45 border-r border-b border-[var(--border-default)] bg-[var(--surface-card)]"
          />
        </div>
      )}
    </div>
  )
}
