import { initialClients } from "@/lib/mock-data/clients"
import type { Client } from "@/types/client"
import type { VehicleType } from "@/types/vehicle"

// In-memory store standing in for a backend. Every function below is async and
// returns fresh copies, so swapping the bodies for real `fetch` calls later is a
// same-signature diff — nothing that imports this module needs to change.
let store: Client[] = initialClients.map((c) => ({ ...c }))

function clone(c: Client): Client {
  return {
    ...c,
    primaryContact: { ...c.primaryContact },
    additionalContacts: c.additionalContacts.map((x) => ({ ...x })),
    contract: c.contract
      ? { ...c.contract, rateCard: c.contract.rateCard.map((r) => ({ ...r })), preferredVehicleTypes: [...c.contract.preferredVehicleTypes] }
      : null,
  }
}

function settle<T>(value: T, ms = 120): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

export async function getClients(): Promise<Client[]> {
  return settle(store.map(clone))
}

export async function getClientById(id: string): Promise<Client | null> {
  const found = store.find((c) => c.id === id)
  return settle(found ? clone(found) : null)
}

export async function createClient(input: Omit<Client, "id" | "createdAt" | "updatedAt">): Promise<Client> {
  const now = new Date().toISOString()
  const client: Client = { ...input, id: `CLI-${Date.now().toString().slice(-6)}`, createdAt: now, updatedAt: now }
  store = [client, ...store]
  return settle(clone(client))
}

export async function updateClient(id: string, patch: Partial<Omit<Client, "id" | "createdAt">>): Promise<Client> {
  let updated: Client | undefined
  store = store.map((c) => {
    if (c.id !== id) return c
    updated = { ...c, ...patch, updatedAt: new Date().toISOString() }
    return updated
  })
  if (!updated) throw new Error(`Client ${id} not found`)
  return settle(clone(updated))
}

export async function deactivateClient(id: string): Promise<Client> {
  return updateClient(id, { status: "inactive" })
}

/** Synchronous on purpose — the Matching engine calls this inline while scoring candidates. */
export function getClientRate(clientId: string, vehicleType: VehicleType): number | null {
  const client = store.find((c) => c.id === clientId)
  if (!client || !client.contract) return null
  const entry = client.contract.rateCard.find((r) => r.vehicleType === vehicleType)
  if (!entry) return null
  const flat = Number(entry.flatRate)
  if (entry.flatRate && !Number.isNaN(flat)) return flat
  const perKm = Number(entry.ratePerKm)
  if (entry.ratePerKm && !Number.isNaN(perKm)) return perKm
  return null
}
