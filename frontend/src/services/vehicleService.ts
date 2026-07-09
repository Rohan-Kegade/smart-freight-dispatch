import { apiGet, apiPost, apiPut, getOrganizationId, toApiDate, toDateInputValue } from "@/services/apiClient"
import type { Vehicle, VehicleForm, VehicleStatus } from "@/types/vehicle"

interface ApiMaintenanceRecord {
  date: string
  type: string
  notes: string | null
  cost: number
}

interface ApiVehicle {
  id: string
  regNo: string
  type: Vehicle["type"]
  status: VehicleStatus
  make: string
  model: string
  year: number
  ownership: Vehicle["ownership"]
  maxWeight: number
  maxVolume: number
  length: number | null
  width: number | null
  height: number | null
  cargo: string[]
  tailLift: boolean
  gps: boolean
  tempRange: string | null
  location: string
  driver: { id: string; name: string } | null
  rcExpiry: string | null
  insPolicy: string | null
  insExpiry: string | null
  fitnessExpiry: string | null
  permitType: Vehicle["permitType"]
  permitExpiry: string | null
  pucExpiry: string | null
  lastServiceDate: string | null
  lastOdo: number | null
  nextServiceDate: string | null
  nextKm: number | null
  maintHistory: ApiMaintenanceRecord[]
}

interface ListResponse {
  items: ApiVehicle[]
}

// The Assignment/Maintenance tabs in VehicleDrawer never let a user change which driver
// is assigned — `driver` only ever carries a display name (Vehicle.driver: string | null).
// This cache remembers the driverId that came back with each vehicle so an edit round-trips
// the same assignment instead of trying to re-resolve a name back to an id.
const driverIdByVehicleId = new Map<string, string | null>()

function formatCost(cost: number): string {
  return `₹${cost.toLocaleString("en-IN")}`
}

function mapDbVehicleToVehicle(v: ApiVehicle): Vehicle {
  driverIdByVehicleId.set(v.id, v.driver?.id ?? null)

  return {
    id: v.id,
    regNo: v.regNo,
    type: v.type,
    status: v.status,
    make: v.make,
    model: v.model,
    year: v.year,
    ownership: v.ownership,
    maxWeight: v.maxWeight,
    maxVolume: v.maxVolume,
    l: v.length != null ? String(v.length) : "",
    w: v.width != null ? String(v.width) : "",
    h: v.height != null ? String(v.height) : "",
    cargo: v.cargo,
    tailLift: v.tailLift,
    gps: v.gps,
    tempRange: v.tempRange ?? "",
    location: v.location,
    driver: v.driver?.name ?? null,
    rcExpiry: toDateInputValue(v.rcExpiry),
    insPolicy: v.insPolicy ?? "",
    insExpiry: toDateInputValue(v.insExpiry),
    fitnessExpiry: toDateInputValue(v.fitnessExpiry),
    permitType: v.permitType,
    permitExpiry: toDateInputValue(v.permitExpiry),
    pucExpiry: toDateInputValue(v.pucExpiry),
    lastServiceDate: toDateInputValue(v.lastServiceDate),
    lastOdo: v.lastOdo ?? 0,
    nextServiceDate: toDateInputValue(v.nextServiceDate),
    nextKm: v.nextKm ?? 0,
    maintHistory: (v.maintHistory ?? []).map((m) => ({
      date: toDateInputValue(m.date),
      type: m.type,
      notes: m.notes ?? "",
      cost: formatCost(m.cost),
    })),
    // No backend model for per-vehicle trip history / utilization stats yet.
    trips: [],
    util: { trips: 0, km: 0, idleDays: 0 },
  }
}

function mapFormToVehiclePayload(form: VehicleForm, organizationId: string) {
  return {
    organizationId,
    regNo: form.regNo.trim(),
    type: form.type,
    status: form.status,
    make: form.make,
    model: form.model,
    year: form.year === "" ? new Date().getFullYear() : Number(form.year),
    ownership: form.ownership,
    maxWeight: Number(form.maxWeight),
    maxVolume: form.maxVolume === "" ? 0 : Number(form.maxVolume),
    length: form.l === "" ? null : Number(form.l),
    width: form.w === "" ? null : Number(form.w),
    height: form.h === "" ? null : Number(form.h),
    cargo: form.cargo,
    tailLift: form.tailLift,
    gps: form.gps,
    tempRange: form.tempRange || null,
    location: form.location,
    driverId: form.status === "ontrip" && form.driver ? (driverIdByVehicleId.get(form.id ?? "") ?? null) : null,
    rcExpiry: toApiDate(form.rcExpiry),
    insPolicy: form.insPolicy || null,
    insExpiry: toApiDate(form.insExpiry),
    fitnessExpiry: toApiDate(form.fitnessExpiry),
    permitType: form.permitType,
    permitExpiry: toApiDate(form.permitExpiry),
    pucExpiry: toApiDate(form.pucExpiry),
    lastServiceDate: toApiDate(form.lastServiceDate),
    lastOdo: form.lastOdo === "" ? null : Number(form.lastOdo),
    nextServiceDate: toApiDate(form.nextServiceDate),
    nextKm: form.nextKm === "" ? null : Number(form.nextKm),
  }
}

export async function getVehicles(): Promise<Vehicle[]> {
  const res = await apiGet<ListResponse>("/api/vehicles?pageSize=100")
  return res.items.map(mapDbVehicleToVehicle)
}

export async function createVehicle(form: VehicleForm): Promise<Vehicle> {
  const organizationId = await getOrganizationId()
  const payload = mapFormToVehiclePayload(form, organizationId)
  const created = await apiPost<ApiVehicle>("/api/vehicles", payload)
  return mapDbVehicleToVehicle(created)
}

export async function updateVehicle(id: string, form: VehicleForm): Promise<Vehicle> {
  const organizationId = await getOrganizationId()
  const payload = mapFormToVehiclePayload(form, organizationId)
  const updated = await apiPut<ApiVehicle>(`/api/vehicles/${id}`, payload)
  return mapDbVehicleToVehicle(updated)
}

export async function setVehicleStatus(id: string, status: VehicleStatus, driverId?: string | null): Promise<Vehicle> {
  const updated = await apiPut<ApiVehicle>(`/api/vehicles/${id}`, {
    status,
    driverId: status === "ontrip" ? driverId : null,
  })
  return mapDbVehicleToVehicle(updated)
}

export async function deactivateVehicle(id: string): Promise<Vehicle> {
  return setVehicleStatus(id, "inactive", null)
}
