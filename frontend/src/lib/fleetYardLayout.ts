import type { VehicleType } from "@/types/vehicle"

export interface Point {
  x: number
  y: number
}

/** Unit vectors for the two horizontal isometric axes (truck length / truck width). */
export const ISO_UX: Point = { x: 0.94, y: 0.42 }
export const ISO_VX: Point = { x: -0.94, y: 0.42 }

export function vAdd(a: Point, b: Point): Point {
  return { x: a.x + b.x, y: a.y + b.y }
}
export function vMul(a: Point, k: number): Point {
  return { x: a.x * k, y: a.y * k }
}
export function vLerp(a: Point, b: Point, f: number): Point {
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }
}

export function pointsToStr(pts: Point[]): string {
  return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")
}

export interface IsoBox {
  top: Point[]
  left: Point[]
  right: Point[]
  A: Point
  B: Point
  C: Point
  D: Point
}

/** Builds the three visible faces of an isometric box (top, left, right) with its near-top-left corner at `origin`. */
export function buildIsoBox(origin: Point, length: number, width: number, height: number): IsoBox {
  const A = origin
  const B = vAdd(A, vMul(ISO_UX, length))
  const D = vAdd(A, vMul(ISO_VX, width))
  const C = vAdd(B, vMul(ISO_VX, width))
  const down: Point = { x: 0, y: height }
  const Bb = vAdd(B, down)
  const Cb = vAdd(C, down)
  const Db = vAdd(D, down)
  return { top: [A, B, C, D], left: [B, C, Cb, Bb], right: [D, C, Cb, Db], A, B, C, D }
}

/** A polyline the road follows; supports sampling a point at any 0-1 progress fraction. */
export class RoadPath {
  private readonly points: Point[]
  private readonly cumulative: number[] = [0]
  readonly total: number

  constructor(points: Point[]) {
    this.points = points
    let tot = 0
    for (let i = 1; i < points.length; i++) {
      tot += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y)
      this.cumulative.push(tot)
    }
    this.total = tot
  }

  at(t: number): Point {
    const target = Math.max(0, Math.min(1, t)) * this.total
    for (let i = 1; i < this.points.length; i++) {
      if (this.cumulative[i] >= target) {
        const seg = this.cumulative[i] - this.cumulative[i - 1]
        const f = seg ? (target - this.cumulative[i - 1]) / seg : 0
        return vLerp(this.points[i - 1], this.points[i], f)
      }
    }
    return this.points[this.points.length - 1]
  }
}

export interface GridOpts {
  x: number
  y: number
  cols: number
  colGap: number
  rowGap: number
}

export interface GridSlots extends GridOpts {
  slots: Point[]
  rows: number
}

/** Lays out a bay of slots for `itemCount` items, always padding by one spare row so the yard reads as a real bay, not a shrink-wrapped list. */
export function gridSlots(itemCount: number, opts: GridOpts): GridSlots {
  const cols = Math.max(1, opts.cols)
  const rows = Math.max(1, Math.ceil((itemCount + 1) / cols))
  const slots: Point[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      slots.push({ x: opts.x + c * opts.colGap, y: opts.y + r * opts.rowGap })
    }
  }
  return { ...opts, cols, slots, rows }
}

export interface VehicleTypeVisual {
  label: string
  cabLength: number
  length: number
  width: number
  height: number
  cabHeight: number
  top: string
  left: string
  right: string
}

/** Isometric dimensions + paint colors per vehicle type — tuned to sit near this app's status hues
 *  (amber/cyan/blue-deep/blue/green) so the yard doesn't clash with the rest of the theme. */
export const VEHICLE_TYPE_VISUALS: Record<VehicleType, VehicleTypeVisual> = {
  mini: { label: "Mini truck", cabLength: 15, length: 24, width: 26, height: 24, cabHeight: 26, top: "#f2b563", left: "#d99a3a", right: "#b87d22" },
  flatbed: { label: "Flatbed", cabLength: 16, length: 56, width: 26, height: 9, cabHeight: 28, top: "#5fc2c9", left: "#379ba3", right: "#257880" },
  reefer: { label: "Refrigerated", cabLength: 16, length: 44, width: 28, height: 34, cabHeight: 30, top: "#c7ddf0", left: "#9cbdd9", right: "#7a9cba" },
  container: { label: "Container trailer", cabLength: 16, length: 60, width: 28, height: 36, cabHeight: 30, top: "#6f93df", left: "#3f63b5", right: "#2f4a8f" },
  van: { label: "Van", cabLength: 0, length: 46, width: 27, height: 33, cabHeight: 0, top: "#83c176", left: "#549a51", right: "#3c7a3d" },
}

export const CAB_VISUAL = { top: "#727c8c", left: "#4c5563", right: "#363c47" }

/** Top-left origin that centers a vehicle's cargo+cab silhouette on (0,0), so a caller can just translate the group to the vehicle's world position. */
export function vehicleBoxOrigin(visual: VehicleTypeVisual): Point {
  const totalLength = visual.cabLength + visual.length
  const center = vMul(vAdd(vMul(ISO_UX, totalLength), vMul(ISO_VX, visual.width)), 0.5)
  return { x: -center.x, y: -center.y - visual.height * 0.5 }
}

/** Flat isometric diamond outline (a parking/maintenance bay marker), centered on `center`. */
export function isoDiamond(center: Point, length: number, width: number): Point[] {
  const half = vMul(vAdd(vMul(ISO_UX, length), vMul(ISO_VX, width)), 0.5)
  const origin = vAdd(center, vMul(half, -1))
  return buildIsoBox(origin, length, width, 0).top
}

export const SCENE_VIEWBOX = { width: 1200, height: 760 }

/** A gentle S-curve the "on the road" vehicles travel along. */
export const ROAD_POINTS: Point[] = [
  { x: -70, y: 602 },
  { x: 210, y: 618 },
  { x: 455, y: 644 },
  { x: 720, y: 620 },
  { x: 985, y: 648 },
  { x: 1270, y: 624 },
]

/** Bay grid origins — shared by useFleetYard (position math) and FleetYardScene (panel drawing) so both agree on where each bay actually is.
 *  Left side stacks the vehicle bays (maintenance above parking); right side stacks the driver bays (on-leave above rest room). */
export const MAINT_GRID = { x: 150, y: 140, cols: 4, colGap: 140, rowGap: 90 }
export const PARK_GRID = { x: 150, y: 330, cols: 5, colGap: 120, rowGap: 100 }
export const HOME_GRID = { x: 828, y: 150, cols: 6, colGap: 67, rowGap: 46 }
export const REST_GRID = { x: 828, y: 380, cols: 6, colGap: 67, rowGap: 46 }

const SLOT_PAD = { x: 46, yTop: 62, yBottom: 34 }

export function gridPanelBounds(grid: GridSlots): { x: number; y: number; width: number; height: number } {
  return {
    x: grid.x - SLOT_PAD.x,
    y: grid.y - SLOT_PAD.yTop,
    width: (grid.cols - 1) * grid.colGap + SLOT_PAD.x * 2,
    height: (grid.rows - 1) * grid.rowGap + SLOT_PAD.yTop + SLOT_PAD.yBottom,
  }
}
