import { downloadCsv, timestampedFilename, type CsvRow } from "@/lib/csv-export"
import { downloadXlsx } from "@/lib/xlsx-export"
import type { ExportFormat } from "@/types/common"

/** Downloads `rows` as CSV or a real .xlsx workbook, named `<base>_<today>.<ext>`. */
export function exportRows(base: string, format: ExportFormat, rows: CsvRow[]) {
  const filename = timestampedFilename(base, format)
  if (format === "xlsx") downloadXlsx(filename, rows)
  else downloadCsv(filename, rows)
}
