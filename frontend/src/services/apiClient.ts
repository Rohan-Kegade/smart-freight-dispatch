const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000"

export const AUTH_TOKEN_STORAGE_KEY = "sfd_auth_token"

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

// Registered by AuthContext so a 401 from anywhere (an expired/invalid token) clears the
// session instead of leaving the app stuck mid-request. apiClient has no router/context
// access itself, so this is a one-way callback rather than a direct import.
let unauthorizedHandler: (() => void) | null = null

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (!res.ok) {
    if (res.status === 401) unauthorizedHandler?.()
    const body = await res.json().catch(() => null)
    throw new ApiError(res.status, body?.message ?? `Request failed with status ${res.status}`)
  }
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

export function apiGet<T>(path: string): Promise<T> {
  return request<T>(path)
}

export function apiPost<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, { method: "POST", body: JSON.stringify(body) })
}

export function apiPut<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, { method: "PUT", body: JSON.stringify(body) })
}

export function apiPatch<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, { method: "PATCH", body: JSON.stringify(body) })
}

export function apiDelete<T = void>(path: string): Promise<T> {
  return request<T>(path, { method: "DELETE" })
}

/** API returns full ISO datetimes; HTML date inputs need exactly "YYYY-MM-DD". */
export function toDateInputValue(iso: string | null | undefined): string {
  return iso ? iso.slice(0, 10) : ""
}

/** Inverse of toDateInputValue — the backend's date schemas are nullish, not empty-string-tolerant. */
export function toApiDate(value: string): string | null {
  return value ? value : null
}

export function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : "Something went wrong"
}
