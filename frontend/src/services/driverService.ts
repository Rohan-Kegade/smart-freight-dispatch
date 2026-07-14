import { apiDelete, apiGet, apiPost, apiPut, toApiDate, toDateInputValue } from "@/services/apiClient"
import { inviteDriverToPortal, type InviteUserResult } from "@/services/userService"
import type { Driver, DriverForm, DriverStatus, EmploymentType, LicenseClass } from "@/types/driver"

interface ApiLeaveRecord {
  rangeStart: string
  rangeEnd: string
  reason: string
  current: boolean
}

interface ApiDriver {
  id: string
  name: string
  empId: string
  phone: string
  status: DriverStatus
  employmentType: string
  depot: string
  emergency: string | null
  address: string | null
  doj: string | null
  classes: LicenseClass[]
  licenseNo: string | null
  authority: string | null
  licenseExpiry: string | null
  hazmatExpiry: string | null
  refrigeratedExpiry: string | null
  oversizedExpiry: string | null
  defensiveExpiry: string | null
  dutyToday: number
  dutyWeek: number
  weekHrs: number[]
  shiftPref: Driver["shiftPref"]
  rating: number
  vehicles: { regNo: string }[]
  leave: ApiLeaveRecord[]
  user: { id: string; email: string; status: "active" | "inactive" | "invited" } | null
}

interface ListResponse {
  items: ApiDriver[]
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase()
}

function formatRangeDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
}

function mapDbDriverToDriver(d: ApiDriver): Driver {
  return {
    id: d.id,
    name: d.name,
    initials: initialsFromName(d.name),
    empId: d.empId,
    phone: d.phone,
    status: d.status,
    employmentType: d.employmentType as EmploymentType,
    depot: d.depot,
    emergency: d.emergency ?? "",
    address: d.address ?? "",
    doj: toDateInputValue(d.doj),
    classes: d.classes,
    licenseNo: d.licenseNo ?? "",
    authority: d.authority ?? "",
    licenseExpiry: toDateInputValue(d.licenseExpiry),
    hazmatExpiry: toDateInputValue(d.hazmatExpiry),
    refrigeratedExpiry: toDateInputValue(d.refrigeratedExpiry),
    oversizedExpiry: toDateInputValue(d.oversizedExpiry),
    defensiveExpiry: toDateInputValue(d.defensiveExpiry),
    dutyToday: d.dutyToday,
    dutyWeek: d.dutyWeek,
    weekHrs: d.weekHrs,
    shiftPref: d.shiftPref,
    // No backend field for a free-text "current route" — only the vehicle FK relation is real.
    assignVehicle: d.vehicles?.[0]?.regNo ?? "",
    assignRoute: "",
    rating: d.rating,
    leave: (d.leave ?? []).map((l) => ({
      range: `${formatRangeDate(l.rangeStart)} – ${formatRangeDate(l.rangeEnd)}`,
      reason: l.reason,
      current: l.current,
    })),
    // No backend model for per-driver trip history / stats yet.
    trips: [],
    stats: { trips: 0, distance: 0, onTime: 0, incidents: 0 },
    portalAccount: d.user ? { email: d.user.email, status: d.user.status } : null,
  }
}

function mapFormToDriverPayload(form: DriverForm) {
  return {
    name: form.name.trim(),
    empId: form.empId,
    phone: form.phone,
    status: form.status,
    employmentType: form.employmentType,
    depot: form.depot,
    emergency: form.emergency || null,
    address: form.address || null,
    doj: toApiDate(form.doj),
    classes: form.classes,
    licenseNo: form.licenseNo || null,
    authority: form.authority || null,
    licenseExpiry: toApiDate(form.licenseExpiry),
    hazmatExpiry: toApiDate(form.hazmatExpiry),
    refrigeratedExpiry: toApiDate(form.refrigeratedExpiry),
    oversizedExpiry: toApiDate(form.oversizedExpiry),
    defensiveExpiry: toApiDate(form.defensiveExpiry),
    dutyToday: form.dutyToday,
    dutyWeek: form.dutyWeek,
    shiftPref: form.shiftPref,
    rating: form.rating,
  }
}

export async function getDrivers(): Promise<Driver[]> {
  const res = await apiGet<ListResponse>("/api/drivers?pageSize=100")
  return res.items.map(mapDbDriverToDriver)
}

export async function createDriver(form: DriverForm): Promise<Driver> {
  const payload = mapFormToDriverPayload(form)
  const created = await apiPost<ApiDriver>("/api/drivers", payload)
  return mapDbDriverToDriver(created)
}

export async function updateDriver(id: string, form: DriverForm): Promise<Driver> {
  const payload = mapFormToDriverPayload(form)
  const updated = await apiPut<ApiDriver>(`/api/drivers/${id}`, payload)
  return mapDbDriverToDriver(updated)
}

export async function setDriverStatus(id: string, status: DriverStatus): Promise<Driver> {
  const updated = await apiPut<ApiDriver>(`/api/drivers/${id}`, { status })
  return mapDbDriverToDriver(updated)
}

export async function deleteDriver(id: string): Promise<void> {
  await apiDelete(`/api/drivers/${id}`)
}

export async function inviteDriverPortalAccess(driver: Driver, email: string): Promise<InviteUserResult> {
  return inviteDriverToPortal({ name: driver.name, email, driverId: driver.id })
}
