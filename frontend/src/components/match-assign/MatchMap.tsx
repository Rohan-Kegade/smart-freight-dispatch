import { useEffect } from "react"
import { MapContainer, Marker, Polyline, TileLayer, useMap } from "react-leaflet"
import L from "leaflet"
import { useTranslation } from "react-i18next"
import type { MatchRecommendation } from "@/types/match-assign"

interface LatLngPoint {
  lat: number
  lng: number
}

interface MatchMapProps {
  pickup: LatLngPoint | null
  drop: LatLngPoint | null
  vehicles: (MatchRecommendation & { lat: number; lng: number })[]
  routeGeometry: [number, number][] | null
  height: number
}

// Rotated-square "teardrop" pin, matching the look of the AddressAutocomplete preview pin but
// built from inline styles (rather than Tailwind classes) since color/size/glyph are all dynamic.
function diamondIcon(color: string, glyph: string, big: boolean) {
  const size = big ? 30 : 22
  const html = `<div style="width:${size}px;height:${size}px;background:${color};display:flex;align-items:center;justify-content:center;border-radius:50% 50% 50% 2px;transform:rotate(45deg);box-shadow:0 3px 8px rgba(0,0,0,.25);color:#fff;font-weight:700;font-size:${
    big ? 13 : 10
  }px"><span style="transform:rotate(-45deg)">${glyph}</span></div>`
  return L.divIcon({ className: "leaflet-div-icon", html, iconSize: [size, size], iconAnchor: [size / 2, size] })
}

/** Fits the map view to whatever pins actually exist — pickup, drop and candidate vehicles are
 *  real, independently-geocoded points that can be spread anywhere across a city, so a fixed
 *  center/zoom would frequently crop pins off-screen. Re-fits whenever the point set changes
 *  (e.g. after "Re-run matching" against a different set of idle vehicles). */
function FitBounds({ points }: { points: LatLngPoint[] }) {
  const map = useMap()
  const key = points.map((p) => `${p.lat},${p.lng}`).join("|")
  useEffect(() => {
    if (points.length === 0) return
    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], 12)
      return
    }
    const bounds = L.latLngBounds(points.map((p): [number, number] => [p.lat, p.lng]))
    map.fitBounds(bounds, { padding: [32, 32] })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return null
}

/** Real Leaflet map for the Match & Assign context panel — plots the request's actual
 *  geocoded pickup/drop points and every candidate vehicle's actual last-known location,
 *  all sourced from the backend (see matchService.ts's getRequestSummary/getCandidates). */
export function MatchMap({ pickup, drop, vehicles, routeGeometry, height }: MatchMapProps) {
  const { t } = useTranslation("matchAssign")
  const points: LatLngPoint[] = [...(pickup ? [pickup] : []), ...(drop ? [drop] : []), ...vehicles.map((v) => ({ lat: v.lat, lng: v.lng }))]
  // The real route can bulge outside the pickup/drop/vehicle bounding box (a river crossing, a
  // hill detour) — fold its points in just for the fit, so the whole path stays on-screen.
  const boundsPoints: LatLngPoint[] = routeGeometry?.length ? [...points, ...routeGeometry.map(([lat, lng]) => ({ lat, lng }))] : points

  if (points.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] px-4 text-center text-xs text-[var(--text-subtle)]"
        style={{ height }}
      >
        {t("Location data isn't available for this request yet")}
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)]" style={{ height }}>
      <MapContainer
        center={[points[0].lat, points[0].lng]}
        zoom={12}
        dragging
        zoomControl
        scrollWheelZoom={false}
        doubleClickZoom
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
        <FitBounds points={boundsPoints} />
        {routeGeometry?.length ? (
          <Polyline positions={routeGeometry} pathOptions={{ color: "#2563eb", weight: 4, opacity: 0.8 }} />
        ) : (
          pickup &&
          drop && (
            <Polyline positions={[[pickup.lat, pickup.lng], [drop.lat, drop.lng]]} pathOptions={{ color: "#2563eb", weight: 3, opacity: 0.75, dashArray: "7 9" }} />
          )
        )}
        {pickup && <Marker position={[pickup.lat, pickup.lng]} icon={diamondIcon("var(--status-green-dot)", "P", false)} />}
        {drop && <Marker position={[drop.lat, drop.lng]} icon={diamondIcon("var(--status-red-dot)", "D", false)} />}
        {vehicles.map((v, i) => (
          <Marker key={v.id} position={[v.lat, v.lng]} icon={diamondIcon(i === 0 ? "var(--status-blue-dot)" : "#60a5fa", String(i + 1), i === 0)} />
        ))}
      </MapContainer>
    </div>
  )
}
