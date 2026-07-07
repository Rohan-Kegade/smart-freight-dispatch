export function formatInr(n: number): string {
  return `₹${n.toLocaleString("en-IN")}`
}

export function scoreColor(score: number): string {
  if (score >= 90) return "#16a34a"
  if (score >= 82) return "#3f9142"
  if (score >= 76) return "#d97706"
  return "#dc2626"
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
  const color = amount < 0 ? "#dc2626" : pct < 0.1 ? "#d97706" : "#16a34a"
  const bg = amount < 0 ? "#fbe9e9" : pct < 0.1 ? "#fbf1e0" : "#e7f6ec"
  const label = `${amount < 0 ? "−" : "+"}${formatInr(Math.abs(amount)).slice(1)}  ${Math.round(pct * 100)}%`
  return { amount, pct, color, bg, label }
}

export interface CertColor {
  bg: string
  color: string
}

export function certColor(cert: string): CertColor {
  if (cert === "Hazmat") return { bg: "#fbe9e9", color: "#a52018" }
  if (cert === "Cold-chain") return { bg: "#e6f6fb", color: "#0e7490" }
  return { bg: "#eef1f4", color: "#667085" }
}
