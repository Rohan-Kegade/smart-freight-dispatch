export type RequestStatus = "draft" | "pending" | "scheduled" | "inprogress" | "completed" | "cancelled"

export type RequestPriority = "standard" | "urgent" | "critical"

export type CargoCategory = "Perishable" | "Fragile" | "Hazmat" | "Liquid" | "ODC" | "Standard Dry" | "Livestock"

export type InProgFilter = "all" | "ontime" | "delayed"

export type RequestDateFilter = "" | "today" | "tomorrow" | "week"

export type RequestTypeFilter = "" | "adhoc" | "recurring"

export interface TransportRequest {
  id: string
  client: string
  category: CargoCategory
  origin: string
  dest: string
  pickup: string
  priority: RequestPriority
  status: RequestStatus
  vehicle: string
  driver: string
  rate: string
  ageMin: number
  recurring: boolean
  delayed: boolean
}

export interface BulkMatchResult {
  id: string
  client: string
  ok: boolean
}
