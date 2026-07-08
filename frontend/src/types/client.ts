import type { VehicleType } from "@/types/vehicle"

export type ClientType = "contracted" | "adhoc"

export type ClientStatus = "active" | "inactive"

export interface ClientContact {
  name: string
  designation: string
  phone: string
  email: string
}

export interface RateCardEntry {
  id: string
  vehicleType: VehicleType
  zone: string
  ratePerKm: string
  flatRate: string
  effectiveFrom: string
}

export interface ContractDetails {
  contractStartDate: string
  contractEndDate: string
  rateCard: RateCardEntry[]
  creditTermsDays: number
  preferredVehicleTypes: VehicleType[]
}

export interface Client {
  id: string
  companyName: string
  clientType: ClientType
  status: ClientStatus
  primaryContact: ClientContact
  additionalContacts: ClientContact[]
  billingAddress: string
  gstin: string
  contract: ContractDetails | null
  notes: string
  createdAt: string
  updatedAt: string
}

export interface ClientStats {
  totalRequestsCount: number
  totalCompletedTrips: number
  totalRevenue: number
  lastRequestDate: string | null
  avgRequestsPerMonth: number
}

// Flattened, string-typed editable form — mirrors the VehicleForm/DriverForm convention
// (numeric/typed fields become plain strings while being edited, parsed back on save).
export interface ClientForm {
  id: string | null
  companyName: string
  clientType: ClientType
  status: ClientStatus
  primaryContact: ClientContact
  additionalContacts: ClientContact[]
  billingAddress: string
  gstin: string
  hasContract: boolean
  contractStartDate: string
  contractEndDate: string
  rateCard: RateCardEntry[]
  creditTermsDays: string
  preferredVehicleTypes: VehicleType[]
  notes: string
}

export type ClientDrawerTab = "basic" | "contacts" | "contract" | "history" | "stats"
