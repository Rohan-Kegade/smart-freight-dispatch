import { useCallback, useEffect, useRef, useState } from "react"
import { MapPin, Move } from "lucide-react"
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet"
import type { LeafletMouseEvent, Marker as LeafletMarker } from "leaflet"
import L from "leaflet"
import { cn } from "@/lib/utils"
import { reverseGeocode, searchAddresses, type AddressSuggestion } from "@/services/geocodeService"

// A plain CSS dot rather than Leaflet's default marker image — sidesteps the classic
// Leaflet-with-bundlers broken-icon-path problem entirely.
const pinIcon = L.divIcon({
  className: "leaflet-div-icon",
  html: '<div class="size-4 cursor-grab rounded-full border-2 border-white bg-[var(--status-red-dot)] shadow-[0_0_0_2px_rgba(0,0,0,.25)] active:cursor-grabbing" />',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

const SEARCH_DEBOUNCE_MS = 400
const MIN_QUERY_LENGTH = 3
const BLUR_CLOSE_DELAY_MS = 150
const MAP_HEIGHT_PX = 260

/** Renders nothing — just listens for clicks on the map and reports the picked point. Has to be
 *  a child of MapContainer since useMapEvents needs the surrounding Leaflet map context. */
function MapClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e: LeafletMouseEvent) {
      onPick(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

interface AddressAutocompleteProps {
  value: string
  onChange: (value: string) => void
  lat: number | null
  lng: number | null
  onCoordsChange: (lat: number | null, lng: number | null) => void
  placeholder?: string
  icon?: React.ReactNode
  className?: string
}

/** Free-text address field with a Nominatim-backed search-as-you-type dropdown and a small map
 *  pin preview once a suggestion is picked. Falls back to plain free text if the user never picks
 *  a suggestion (or the lookup is briefly unavailable) — the parent form's own submit-time
 *  geocoding is still the safety net, this only ever offers a preview/shortcut on top of it. */
export function AddressAutocomplete({ value, onChange, lat, lng, onCoordsChange, placeholder, icon, className }: AddressAutocompleteProps) {
  const [open, setOpen] = useState(false)
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([])
  const [searched, setSearched] = useState(false)
  // Bumped only when a *new* address is picked from the dropdown, so the map recenters on a real
  // jump — never on a drag/click fine-tune, which would otherwise force a full Leaflet remount
  // (via the `key` below) and snap the view back to center mid-drag.
  const [mapEpoch, setMapEpoch] = useState(0)
  const [locating, setLocating] = useState(false)
  const lastSelectedLabel = useRef<string | null>(null)
  const skipNextSearch = useRef(false)
  // Set only from the real DOM input handler below — never from this effect itself, so React
  // StrictMode's dev-only double-invoke of effects (which would immediately re-consume a
  // ref-based "first render" flag set *inside* the effect) can't defeat this guard. A pre-filled
  // value (a saved edit-form address, or a form's default placeholder text) shouldn't burn the
  // shared 1-req/sec Nominatim budget before the user has actually typed anything.
  const hasUserInteracted = useRef(false)
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
      if (blurTimer.current) clearTimeout(blurTimer.current)
    }
  }, [])

  useEffect(() => {
    if (!hasUserInteracted.current) return
    if (skipNextSearch.current) {
      skipNextSearch.current = false
      return
    }
    if (debounceTimer.current) clearTimeout(debounceTimer.current)
    if (value.trim().length < MIN_QUERY_LENGTH) {
      setSuggestions([])
      setSearched(false)
      return
    }
    debounceTimer.current = setTimeout(() => {
      searchAddresses(value)
        .then((results) => {
          setSuggestions(results)
          setSearched(true)
        })
        .catch(() => {
          // Advisory lookup only — a failed/rate-limited search just means no dropdown this
          // round, never an error surfaced to the user typing.
          setSuggestions([])
          setSearched(true)
        })
    }, SEARCH_DEBOUNCE_MS)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  const handleChange = useCallback(
    (text: string) => {
      hasUserInteracted.current = true
      onChange(text)
      if (text !== lastSelectedLabel.current) onCoordsChange(null, null)
    },
    [onChange, onCoordsChange]
  )

  const handlePick = useCallback(
    (s: AddressSuggestion) => {
      lastSelectedLabel.current = s.label
      skipNextSearch.current = true
      onChange(s.label)
      onCoordsChange(s.lat, s.lng)
      setSuggestions([])
      setSearched(false)
      setOpen(false)
      setMapEpoch((e) => e + 1)
    },
    [onChange, onCoordsChange]
  )

  /** Drag-the-pin / click-the-map handler — moves the marker immediately (coords are already
   *  known-good, straight from Leaflet), then best-effort reverse-geocodes to keep the address
   *  text in sync. A failed reverse lookup just leaves the address text as-is; the coordinates
   *  (what matching/geocoding actually rely on) are already correct either way. */
  const applyPickedPoint = useCallback(
    (pickedLat: number, pickedLng: number) => {
      onCoordsChange(pickedLat, pickedLng)
      setLocating(true)
      reverseGeocode(pickedLat, pickedLng)
        .then((label) => {
          if (!label) return
          lastSelectedLabel.current = label
          skipNextSearch.current = true
          onChange(label)
        })
        .finally(() => setLocating(false))
    },
    [onChange, onCoordsChange]
  )

  const handleFocus = useCallback(() => setOpen(true), [])
  const handleBlur = useCallback(() => {
    blurTimer.current = setTimeout(() => setOpen(false), BLUR_CLOSE_DELAY_MS)
  }, [])

  const showDropdown = open && value.trim().length >= MIN_QUERY_LENGTH

  return (
    <div>
      <div className="relative">
        {icon ?? <MapPin className="pointer-events-none absolute top-1/2 left-[11px] size-[15px] -translate-y-1/2 text-[var(--text-subtle)]" strokeWidth={2} />}
        <input
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          className={cn("w-full rounded-[10px] border py-2.5 pr-3 pl-9 text-[13.5px] text-[var(--text-heading)] outline-none", className)}
        />
        {showDropdown && (
          <div className="absolute top-[calc(100%+6px)] right-0 left-0 z-30 max-h-[260px] overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1.5 shadow-[0_12px_32px_rgba(16,24,40,.14)]">
            {suggestions.map((s, i) => (
              <div
                key={`${s.lat},${s.lng},${i}`}
                onMouseDown={() => handlePick(s)}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-[9px] hover:bg-[var(--surface-page)]"
              >
                <MapPin className="size-[15px] flex-shrink-0 text-[var(--text-subtle)]" strokeWidth={2} />
                <div className="min-w-0 truncate text-[13px] font-medium text-[var(--text-heading)]">{s.label}</div>
              </div>
            ))}
            {suggestions.length === 0 && searched && <div className="px-2.5 py-2 text-[12.5px] text-[var(--text-subtle)]">No matching locations found</div>}
          </div>
        )}
      </div>
      {lat != null && lng != null && (
        <div className="mt-2">
          <div className="relative overflow-hidden rounded-[10px] border border-[var(--border-subtle)]" style={{ height: MAP_HEIGHT_PX }}>
            <MapContainer
              key={mapEpoch}
              center={[lat, lng]}
              zoom={15}
              dragging
              zoomControl
              scrollWheelZoom={false}
              doubleClickZoom
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
              <Marker
                position={[lat, lng]}
                icon={pinIcon}
                draggable
                eventHandlers={{
                  dragend: (e) => {
                    const pos = (e.target as LeafletMarker).getLatLng()
                    applyPickedPoint(pos.lat, pos.lng)
                  },
                }}
              />
              <MapClickHandler onPick={applyPickedPoint} />
            </MapContainer>
            {locating && (
              <div className="absolute top-2 left-2 z-[1000] rounded-full bg-[var(--surface-card)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-subtle)] shadow-[0_2px_6px_rgba(16,24,40,.16)]">
                Updating address…
              </div>
            )}
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[var(--text-subtle)]">
            <Move className="size-3 flex-shrink-0" strokeWidth={2} />
            Drag the pin or click the map to set the exact location
          </div>
        </div>
      )}
    </div>
  )
}
