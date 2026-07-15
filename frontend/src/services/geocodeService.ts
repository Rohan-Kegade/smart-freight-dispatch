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
