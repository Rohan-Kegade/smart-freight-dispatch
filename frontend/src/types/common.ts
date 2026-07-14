export type ComplianceStatus = "valid" | "soon" | "expired"

export type ExportFormat = "csv" | "xlsx"

export type WeightUnit = "kg" | "tons"

export interface TagColor {
  bg: string
  color: string
}

export interface StatusMeta {
  label: string
  color: string
  bg: string
  dot: string
}

export interface TimelineStatusMeta {
  label: string
  c: string
  bg: string
  dot: string
}
