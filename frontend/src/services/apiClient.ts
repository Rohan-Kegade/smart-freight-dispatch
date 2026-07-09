const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000"

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  })

  if (!res.ok) {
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

export function apiDelete<T = void>(path: string): Promise<T> {
  return request<T>(path, { method: "DELETE" })
}

// Cached for the session — the app has no auth/org context yet (single-tenant demo),
// so every write just needs the one seeded organization's id.
let orgIdPromise: Promise<string> | null = null

export function getOrganizationId(): Promise<string> {
  if (!orgIdPromise) {
    orgIdPromise = apiGet<{ items: { id: string; companyName: string }[] }>("/api/organizations")
      .then((res) => {
        const org = res.items[0]
        if (!org) throw new Error("No organization found")
        return org.id
      })
      .catch((err) => {
        orgIdPromise = null
        throw err
      })
  }
  return orgIdPromise
}

// Same rationale/pattern as getOrganizationId() — no auth context yet, so writes that need a
// "who did this" id (e.g. ScheduledRoute.createdByUserId) use the one seeded demo user.
let userIdPromise: Promise<string> | null = null

export function getUserId(): Promise<string> {
  if (!userIdPromise) {
    userIdPromise = apiGet<{ items: { id: string; name: string }[] }>("/api/users")
      .then((res) => {
        const user = res.items[0]
        if (!user) throw new Error("No user found")
        return user.id
      })
      .catch((err) => {
        userIdPromise = null
        throw err
      })
  }
  return userIdPromise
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
