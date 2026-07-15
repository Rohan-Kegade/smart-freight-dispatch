import { apiGet } from "@/services/apiClient"

export interface AddressSuggestion {
  label: string
  lat: number
  lng: number
}

interface SearchResponse {
  results: AddressSuggestion[]
}

const MIN_QUERY_LENGTH = 3

/** Backs the address-autocomplete dropdown. Never surfaces an error to the caller beyond a
 *  rejected promise — AddressAutocomplete treats any failure (network error, 429 from the
 *  shared Nominatim rate limit) as "no suggestions this round", not a user-facing error. */
export async function searchAddresses(query: string): Promise<AddressSuggestion[]> {
  if (query.trim().length < MIN_QUERY_LENGTH) return []
  const res = await apiGet<SearchResponse>(`/api/geocode/search?q=${encodeURIComponent(query)}`)
  return res.results
}

interface ReverseResponse {
  label: string | null
}

/** Resolves a lat/lng back to a human-readable address — backs the interactive map preview's
 *  drag-the-pin / click-the-map flow. Returns null on any failure; the caller keeps the
 *  coordinates either way, since those came straight from the map and are already known-good. */
export async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  const res = await apiGet<ReverseResponse>(`/api/geocode/reverse?lat=${lat}&lng=${lng}`)
  return res.label
}
