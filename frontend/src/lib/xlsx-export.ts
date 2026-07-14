import * as XLSX from "xlsx"
import type { CsvRow } from "@/lib/csv-export"

/** Triggers a browser download of `rows` as a real .xlsx workbook. No-ops on an empty set
 *  rather than downloading a headerless file. */
export function downloadXlsx(filename: string, rows: CsvRow[], sheetName = "Sheet1") {
  if (rows.length === 0) return
  const worksheet = XLSX.utils.json_to_sheet(rows)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)
  XLSX.writeFile(workbook, filename)
}
