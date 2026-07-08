export function formatInr(n: number): string {
  return `₹${n.toLocaleString("en-IN")}`
}

export function scoreColor(score: number): string {
  if (score >= 90) return "var(--status-green-dot)"
  if (score >= 82) return "var(--status-green-dot)"
  if (score >= 76) return "var(--status-amber-dot)"
  return "var(--status-red-dot)"
}

export function marginPct(cost: number, quoted: number): number {
  return (quoted - cost) / quoted
}

export interface MarginMeta {
  amount: number
  pct: number
  color: string
  bg: string
  label: string
}

export function marginMeta(cost: number, quoted: number): MarginMeta {
  const amount = quoted - cost
  const pct = marginPct(cost, quoted)
  const color = amount < 0 ? "var(--status-red-dot)" : pct < 0.1 ? "var(--status-amber-dot)" : "var(--status-green-dot)"
  const bg = amount < 0 ? "var(--status-red-bg)" : pct < 0.1 ? "var(--status-amber-bg)" : "var(--status-green-bg)"
  const label = `${amount < 0 ? "−" : "+"}${formatInr(Math.abs(amount)).slice(1)}  ${Math.round(pct * 100)}%`
  return { amount, pct, color, bg, label }
}

export interface CertColor {
  bg: string
  color: string
}

export function certColor(cert: string): CertColor {
  if (cert === "Hazmat") return { bg: "var(--status-red-bg)", color: "var(--status-red-fg)" }
  if (cert === "Cold-chain") return { bg: "var(--status-cyan-bg)", color: "var(--status-cyan-fg)" }
  return { bg: "var(--status-grey-bg)", color: "var(--text-muted)" }
}
