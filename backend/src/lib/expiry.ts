export const DOCUMENT_EXPIRY_WARNING_DAYS = 30

export function daysUntil(d: Date | null): number | null {
  if (!d) return null
  return Math.round((d.getTime() - Date.now()) / 86400000)
}

export function daysLabel(days: number): string {
  return days < 0 ? `expired ${Math.abs(days)}d ago` : `expires in ${days} day${days === 1 ? "" : "s"}`
}

export function soonestExpiry(pairs: [string, Date | null][]): { days: number; label: string } | null {
  let best: { days: number; label: string } | null = null
  for (const [label, date] of pairs) {
    const days = daysUntil(date)
    if (days === null) continue
    if (!best || days < best.days) best = { days, label }
  }
  return best
}

export type DocumentState = "green" | "amber" | "red"

export function expiryState(days: number | null): DocumentState {
  if (days === null) return "green"
  if (days < 0) return "red"
  if (days < DOCUMENT_EXPIRY_WARNING_DAYS) return "amber"
  return "green"
}
