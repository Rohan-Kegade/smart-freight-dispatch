import { ApiError, apiDelete, apiGet, apiPost, apiPut, toApiDate, toDateInputValue } from "@/services/apiClient"
import type { Client, ClientContact, ClientStatus, RateCardEntry } from "@/types/client"
import type { VehicleType } from "@/types/vehicle"

interface ApiClientContact {
  id: string
  name: string
  designation: string | null
  phone: string
  email: string | null
}

interface ApiRateCardEntry {
  id: string
  vehicleType: VehicleType
  zone: string
  ratePerKm: number | null
  flatRate: number | null
  effectiveFrom: string
}

interface ApiContract {
  contractStartDate: string
  contractEndDate: string | null
  creditTermsDays: number
  preferredVehicleTypes: VehicleType[]
  rateCard: ApiRateCardEntry[]
}

interface ApiClient {
  id: string
  companyName: string
  clientType: Client["clientType"]
  status: Client["status"]
  primaryContactName: string
  primaryContactDesignation: string | null
  primaryContactPhone: string
  primaryContactEmail: string | null
  billingAddress: string
  gstin: string | null
  notes: string | null
  additionalContacts: ApiClientContact[]
  contract: ApiContract | null
  createdAt: string
  updatedAt: string
}

interface ListResponse {
  items: ApiClient[]
}

// Refreshed on every getClients()/createClient()/updateClient() call so getClientRate
// (called synchronously and inline from the matching engine) always has a recent snapshot.
let cache: Client[] = []

function upsertCache(client: Client) {
  cache = [client, ...cache.filter((c) => c.id !== client.id)]
}

function mapContact(c: ApiClientContact): ClientContact {
  return { name: c.name, designation: c.designation ?? "", phone: c.phone, email: c.email ?? "" }
}

function mapRateCardEntry(r: ApiRateCardEntry): RateCardEntry {
  return {
    id: r.id,
    vehicleType: r.vehicleType,
    zone: r.zone,
    ratePerKm: r.ratePerKm != null ? String(r.ratePerKm) : "",
    flatRate: r.flatRate != null ? String(r.flatRate) : "",
    effectiveFrom: toDateInputValue(r.effectiveFrom),
  }
}

function mapDbClientToClient(c: ApiClient): Client {
  return {
    id: c.id,
    companyName: c.companyName,
    clientType: c.clientType,
    status: c.status,
    primaryContact: {
      name: c.primaryContactName,
      designation: c.primaryContactDesignation ?? "",
      phone: c.primaryContactPhone,
      email: c.primaryContactEmail ?? "",
    },
    additionalContacts: c.additionalContacts.map(mapContact),
    billingAddress: c.billingAddress,
    gstin: c.gstin ?? "",
    contract: c.contract
      ? {
          contractStartDate: toDateInputValue(c.contract.contractStartDate),
          contractEndDate: toDateInputValue(c.contract.contractEndDate),
          rateCard: c.contract.rateCard.map(mapRateCardEntry),
          creditTermsDays: c.contract.creditTermsDays,
          preferredVehicleTypes: c.contract.preferredVehicleTypes,
        }
      : null,
    notes: c.notes ?? "",
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  }
}

/** Only includes keys actually present in `patch`, so a partial patch (e.g. just `status`) stays partial. */
function mapClientPatchToApiPayload(patch: Partial<Omit<Client, "id" | "createdAt">>): Record<string, unknown> {
  const payload: Record<string, unknown> = {}

  if (patch.companyName !== undefined) payload.companyName = patch.companyName.trim()
  if (patch.clientType !== undefined) payload.clientType = patch.clientType
  if (patch.status !== undefined) payload.status = patch.status
  if (patch.billingAddress !== undefined) payload.billingAddress = patch.billingAddress.trim()
  if (patch.gstin !== undefined) payload.gstin = patch.gstin || null
  if (patch.notes !== undefined) payload.notes = patch.notes || null

  if (patch.primaryContact !== undefined) {
    payload.primaryContactName = patch.primaryContact.name.trim()
    payload.primaryContactDesignation = patch.primaryContact.designation || null
    payload.primaryContactPhone = patch.primaryContact.phone.trim()
    payload.primaryContactEmail = patch.primaryContact.email || null
  }

  if (patch.additionalContacts !== undefined) {
    payload.additionalContacts = patch.additionalContacts.map((c) => ({
      name: c.name.trim(),
      designation: c.designation || null,
      phone: c.phone.trim(),
      email: c.email || null,
    }))
  }

  if (patch.contract !== undefined) {
    payload.contract = patch.contract
      ? {
          contractStartDate: toApiDate(patch.contract.contractStartDate),
          contractEndDate: toApiDate(patch.contract.contractEndDate),
          creditTermsDays: patch.contract.creditTermsDays,
          preferredVehicleTypes: patch.contract.preferredVehicleTypes,
          rateCard: patch.contract.rateCard.map((r) => ({
            vehicleType: r.vehicleType,
            zone: r.zone.trim(),
            ratePerKm: r.ratePerKm ? Number(r.ratePerKm) : undefined,
            flatRate: r.flatRate ? Number(r.flatRate) : undefined,
            effectiveFrom: toApiDate(r.effectiveFrom),
          })),
        }
      : null
  }

  return payload
}

export async function getClients(): Promise<Client[]> {
  const res = await apiGet<ListResponse>("/api/clients?pageSize=100")
  cache = res.items.map(mapDbClientToClient)
  return cache
}

export async function getClientById(id: string): Promise<Client | null> {
  try {
    const client = await apiGet<ApiClient>(`/api/clients/${id}`)
    return mapDbClientToClient(client)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null
    throw err
  }
}

export async function createClient(input: Omit<Client, "id" | "createdAt" | "updatedAt">): Promise<Client> {
  const payload = mapClientPatchToApiPayload(input)
  const created = await apiPost<ApiClient>("/api/clients", payload)
  const client = mapDbClientToClient(created)
  upsertCache(client)
  return client
}

export async function updateClient(id: string, patch: Partial<Omit<Client, "id" | "createdAt">>): Promise<Client> {
  const payload = mapClientPatchToApiPayload(patch)
  const updated = await apiPut<ApiClient>(`/api/clients/${id}`, payload)
  const client = mapDbClientToClient(updated)
  upsertCache(client)
  return client
}

export async function setClientStatus(id: string, status: ClientStatus): Promise<Client> {
  return updateClient(id, { status })
}

export async function deleteClient(id: string): Promise<void> {
  await apiDelete(`/api/clients/${id}`)
  cache = cache.filter((c) => c.id !== id)
}

/** Synchronous on purpose — the Matching engine calls this inline while scoring candidates. */
export function getClientRate(clientId: string, vehicleType: VehicleType): number | null {
  const client = cache.find((c) => c.id === clientId)
  if (!client || !client.contract) return null
  const entry = client.contract.rateCard.find((r) => r.vehicleType === vehicleType)
  if (!entry) return null
  const flat = Number(entry.flatRate)
  if (entry.flatRate && !Number.isNaN(flat)) return flat
  const perKm = Number(entry.ratePerKm)
  if (entry.ratePerKm && !Number.isNaN(perKm)) return perKm
  return null
}
