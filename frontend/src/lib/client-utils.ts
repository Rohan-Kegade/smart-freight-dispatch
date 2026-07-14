import type { TransportRequest } from "@/types/request"
import type { Client, ClientContact, ClientForm, ClientStats, ClientStatus, ClientType, RateCardEntry } from "@/types/client"
import type { VehicleType } from "@/types/vehicle"

export interface ClientMeta {
  label: string
  color: string
  bg: string
  dot: string
}

export const clientTypeMeta: Record<ClientType, ClientMeta> = {
  contracted: { label: "Contracted", color: "var(--status-blue-fg)", bg: "var(--status-blue-bg)", dot: "var(--status-blue-dot)" },
  adhoc: { label: "Ad-hoc", color: "var(--status-grey-fg)", bg: "var(--status-grey-bg)", dot: "var(--status-grey-dot)" },
}

export const clientStatusMeta: Record<ClientStatus, ClientMeta> = {
  active: { label: "Active", color: "var(--status-green-fg)", bg: "var(--status-green-bg)", dot: "var(--status-green-dot)" },
  inactive: { label: "Inactive", color: "var(--status-grey-fg)", bg: "var(--status-grey-bg)", dot: "var(--status-grey-dot)" },
}

export const vehicleTypeLabels: Record<VehicleType, string> = {
  mini: "Mini Truck",
  flatbed: "Flatbed",
  reefer: "Refrigerated",
  container: "Container",
  van: "Van",
}

export function formatDate(iso: string): string {
  if (!iso) return "—"
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
}

// TransportRequest models the client as a plain company-name string rather than a
// foreign key, so history is matched by name until the backend adds a real clientId.
export function requestsForClient(client: Client, requests: TransportRequest[]): TransportRequest[] {
  return requests.filter((r) => r.client === client.companyName)
}

function parseRate(rate: string): number {
  const n = Number(rate.replace(/[^\d.]/g, ""))
  return Number.isNaN(n) ? 0 : n
}

export function computeClientStats(client: Client, requests: TransportRequest[]): ClientStats {
  const own = requestsForClient(client, requests)
  const completed = own.filter((r) => r.status === "completed")
  const totalRevenue = completed.reduce((sum, r) => sum + parseRate(r.rate), 0)
  const mostRecent = own.length ? own.reduce((a, b) => (a.ageMin <= b.ageMin ? a : b)) : null

  return {
    totalRequestsCount: own.length,
    totalCompletedTrips: completed.length,
    totalRevenue,
    lastRequestDate: mostRecent ? mostRecent.pickup : null,
    avgRequestsPerMonth: Math.round((own.length / 3) * 10) / 10,
  }
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isValidPhone(phone: string): boolean {
  return /^\+?[\d\s]{8,15}$/.test(phone.trim())
}

export function blankClientForm(): ClientForm {
  return {
    id: null,
    companyName: "",
    clientType: "adhoc",
    status: "active",
    primaryContact: { name: "", designation: "", phone: "", email: "" },
    additionalContacts: [],
    billingAddress: "",
    gstin: "",
    hasContract: false,
    contractStartDate: "",
    contractEndDate: "",
    rateCard: [],
    creditTermsDays: "30",
    preferredVehicleTypes: [],
    notes: "",
  }
}

export function clientToForm(c: Client): ClientForm {
  return {
    id: c.id,
    companyName: c.companyName,
    clientType: c.clientType,
    status: c.status,
    primaryContact: { ...c.primaryContact },
    additionalContacts: c.additionalContacts.map((x) => ({ ...x })),
    billingAddress: c.billingAddress,
    gstin: c.gstin,
    hasContract: !!c.contract,
    contractStartDate: c.contract?.contractStartDate ?? "",
    contractEndDate: c.contract?.contractEndDate ?? "",
    rateCard: c.contract ? c.contract.rateCard.map((r) => ({ ...r })) : [],
    creditTermsDays: c.contract ? String(c.contract.creditTermsDays) : "30",
    preferredVehicleTypes: c.contract ? [...c.contract.preferredVehicleTypes] : [],
    notes: c.notes,
  }
}

export function formToClientPayload(f: ClientForm): Omit<Client, "id" | "createdAt" | "updatedAt"> {
  return {
    companyName: f.companyName.trim(),
    clientType: f.clientType,
    status: f.status,
    primaryContact: { ...f.primaryContact },
    additionalContacts: f.additionalContacts.map((c) => ({ ...c })),
    billingAddress: f.billingAddress.trim(),
    gstin: f.gstin.trim(),
    contract:
      f.clientType === "contracted" && f.hasContract
        ? {
            contractStartDate: f.contractStartDate,
            contractEndDate: f.contractEndDate,
            rateCard: f.rateCard,
            creditTermsDays: Number(f.creditTermsDays) || 0,
            preferredVehicleTypes: f.preferredVehicleTypes,
          }
        : null,
    notes: f.notes,
  }
}

export interface ClientFormErrors {
  companyName?: string
  primaryContactName?: string
  primaryContactPhone?: string
  primaryContactEmail?: string
  billingAddress?: string
  gstin?: string
  contractDates?: string
}

export function validateClientForm(f: ClientForm): ClientFormErrors {
  const e: ClientFormErrors = {}
  if (!f.companyName.trim()) e.companyName = "Company name is required"
  if (!f.primaryContact.name.trim()) e.primaryContactName = "Primary contact name is required"
  if (!f.primaryContact.phone.trim()) e.primaryContactPhone = "Phone number is required"
  else if (!isValidPhone(f.primaryContact.phone)) e.primaryContactPhone = "Enter a valid phone number"
  if (f.primaryContact.email && !isValidEmail(f.primaryContact.email)) e.primaryContactEmail = "Enter a valid email address"
  if (!f.billingAddress.trim()) e.billingAddress = "Billing address is required"
  if (f.gstin && !/^[0-9A-Z]{15}$/.test(f.gstin.trim())) e.gstin = "GSTIN should be 15 characters"
  if (f.clientType === "contracted" && f.hasContract && f.contractStartDate && f.contractEndDate && f.contractEndDate < f.contractStartDate) {
    e.contractDates = "Contract end date must be after the start date"
  }
  return e
}

export function blankRateCardEntry(): RateCardEntry {
  return { id: `RC-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, vehicleType: "mini", zone: "", ratePerKm: "", flatRate: "", effectiveFrom: "" }
}

export function blankContact(): ClientContact {
  return { name: "", designation: "", phone: "", email: "" }
}
