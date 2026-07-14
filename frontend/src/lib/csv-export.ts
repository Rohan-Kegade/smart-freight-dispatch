export type CsvRow = Record<string, string | number | boolean | null | undefined>

function escapeCsvCell(value: unknown): string {
  const s = value === null || value === undefined ? "" : String(value)
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function toCsvString(rows: CsvRow[]): string {
  const headers = Object.keys(rows[0])
  const lines = [headers.map(escapeCsvCell).join(","), ...rows.map((r) => headers.map((h) => escapeCsvCell(r[h])).join(","))]
  // Leading BOM so Excel opens UTF-8 (e.g. ₹, non-Latin names) without mangling it.
  return `﻿${lines.join("\r\n")}`
}

/** Triggers a browser download of `rows` as a CSV file. No-ops on an empty set rather than
 *  downloading a headerless file. */
export function downloadCsv(filename: string, rows: CsvRow[]) {
  if (rows.length === 0) return
  const blob = new Blob([toCsvString(rows)], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/** Stamps a filename with today's date, e.g. `drivers_2026-07-14.csv`. */
export function timestampedFilename(base: string, ext: string = "csv"): string {
  return `${base}_${new Date().toISOString().slice(0, 10)}.${ext}`
}
