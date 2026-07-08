import type {
  CargoDetails,
  DayOfWeek,
  DefaultAssignment,
  RateInfo,
  Recurrence,
  RouteException,
  ScheduledRoute,
  ScheduledRouteStatus,
} from "@/types/scheduled-route"
import type { CargoCategory } from "@/types/request"
import type { VehicleType } from "@/types/vehicle"

function cargo(cargoType: string, categories: CargoCategory[], weight: number, volume: number, notes = ""): CargoDetails {
  return { cargoType, categories, weight, weightUnit: "tons", volume, volumeUnit: "cbm", specialHandlingNotes: notes }
}

function recurrence(
  pattern: Recurrence["pattern"],
  daysOfWeek: DayOfWeek[],
  startDate: string,
  endDate: string | null,
  departureTime: string,
  estimatedDurationMinutes: number
): Recurrence {
  return { pattern, daysOfWeek, startDate, endDate, departureTime, estimatedDurationMinutes }
}

function assignment(defaultVehicleId: string, defaultDriverId: string, fallbackVehicleType: VehicleType): DefaultAssignment {
  return { defaultVehicleId, defaultDriverId, fallbackVehicleType }
}

function rate(basis: RateInfo["basis"], value: number, isOverride = false): RateInfo {
  return { basis, rate: value, isOverride }
}

let excSeq = 0
function exception(date: string, type: RouteException["type"], reason: string, extra: Partial<RouteException> = {}): RouteException {
  excSeq += 1
  return { id: `RX-${excSeq}`, date, type, reason, ...extra }
}

interface RawRoute {
  id: string
  routeName: string
  clientId: string
  status: ScheduledRouteStatus
  origin: string
  destination: string
  cargoDetails: CargoDetails
  recurrence: Recurrence
  defaultAssignment: DefaultAssignment
  rateInfo: RateInfo
  exceptions?: RouteException[]
  generationHorizonDays?: number
  createdAt: string
}

const raw: RawRoute[] = [
  {
    id: "SR-2001",
    routeName: "Bhiwandi–Pune DC Daily Run",
    clientId: "CLI-1001",
    status: "active",
    origin: "Bhiwandi Warehouse, Thane",
    destination: "Pune Distribution Center, Wagholi",
    cargoDetails: cargo("Packaged FMCG goods", ["Standard Dry"], 8, 24, "Shrink-wrapped pallets"),
    recurrence: recurrence("daily", [], "2026-04-01", null, "08:00", 180),
    defaultAssignment: assignment("V1", "D1", "flatbed"),
    rateInfo: rate("perTrip", 16500),
    exceptions: [exception("2026-08-15", "reschedule", "Independence Day — depot opens late", { newDepartureTime: "11:00" })],
    createdAt: "2026-03-20T09:00:00.000Z",
  },
  {
    id: "SR-2002",
    routeName: "JNPT–Pune ICD Container Shuttle",
    clientId: "CLI-1008",
    status: "active",
    origin: "JNPT Terminal, Navi Mumbai",
    destination: "Pune ICD, Dighi",
    cargoDetails: cargo("Export/import 40ft container", ["Standard Dry"], 22, 68, "Customs-cleared containers only"),
    recurrence: recurrence("weekly", ["Mon", "Wed", "Fri"], "2026-04-15", null, "06:00", 240),
    defaultAssignment: assignment("V3", "D8", "container"),
    rateInfo: rate("perTrip", 28000),
    createdAt: "2026-04-02T09:00:00.000Z",
  },
  {
    id: "SR-2003",
    routeName: "Nashik–Pune Weekly Restock",
    clientId: "CLI-1006",
    status: "active",
    origin: "Nashik Fulfillment Center",
    destination: "Pune Retail Hub",
    cargoDetails: cargo("Palletized FMCG", ["Standard Dry"], 14, 40, "Tuesday/Friday fixed slots"),
    recurrence: recurrence("custom-days", ["Tue", "Fri"], "2026-05-01", null, "09:00", 210),
    defaultAssignment: assignment("V11", "D10", "flatbed"),
    rateInfo: rate("perTrip", 19800),
    createdAt: "2026-04-22T09:00:00.000Z",
  },
  {
    id: "SR-2004",
    routeName: "Mumbai–Pune Cold Chain Daily",
    clientId: "CLI-1007",
    status: "active",
    origin: "Amul Cold Store, Bhiwandi",
    destination: "Pune Distribution Center",
    cargoDetails: cargo("Dairy (chilled)", ["Perishable"], 9, 30, "−4°C to +4°C cold chain, SLA critical"),
    recurrence: recurrence("daily", [], "2026-05-01", null, "05:30", 150),
    defaultAssignment: assignment("V8", "D3", "reefer"),
    rateInfo: rate("perTrip", 9000),
    createdAt: "2026-04-25T09:00:00.000Z",
  },
  {
    id: "SR-2005",
    routeName: "Nashik–Mumbai Cold-Chain Produce Run",
    clientId: "CLI-1004",
    status: "active",
    origin: "Nashik Produce Warehouse",
    destination: "Mumbai Dark Store, Andheri",
    cargoDetails: cargo("Fresh produce (chilled)", ["Perishable"], 7, 22),
    recurrence: recurrence("daily", [], "2026-04-10", null, "04:00", 200),
    defaultAssignment: assignment("V12", "D5", "reefer"),
    rateInfo: rate("perTrip", 9500),
    exceptions: [exception("2026-07-15", "skip", "Vehicle scheduled for reefer unit service that morning")],
    createdAt: "2026-04-01T09:00:00.000Z",
  },
  {
    id: "SR-2006",
    routeName: "Pune Local Parcel Circuit",
    clientId: "CLI-1005",
    status: "active",
    origin: "Pune Sortation Center, Kharadi",
    destination: "Pune Local (multi-stop)",
    cargoDetails: cargo("Last-mile parcels", ["Standard Dry"], 1.2, 6),
    recurrence: recurrence("daily", [], "2026-04-01", null, "10:00", 90),
    defaultAssignment: assignment("V4", "D2", "mini"),
    rateInfo: rate("perKm", 26),
    exceptions: [
      exception("2026-07-20", "substitute-vehicle", "V4 booked for scheduled maintenance", { substituteVehicleId: "V9" }),
    ],
    createdAt: "2026-03-25T09:00:00.000Z",
  },
  {
    id: "SR-2007",
    routeName: "Pune–Kharadi Van Route",
    clientId: "CLI-1005",
    status: "active",
    origin: "Pune Sortation Center, Kharadi",
    destination: "Kharadi IT Park Cluster",
    cargoDetails: cargo("Parcels", ["Standard Dry"], 0.8, 4),
    recurrence: recurrence("custom-days", ["Mon", "Wed", "Fri"], "2026-05-10", null, "14:00", 60),
    defaultAssignment: assignment("V5", "D18", "van"),
    rateInfo: rate("perTrip", 5200),
    createdAt: "2026-04-28T09:00:00.000Z",
  },
  {
    id: "SR-2008",
    routeName: "Pune–Nagpur ODC Steel Run",
    clientId: "CLI-1002",
    status: "active",
    origin: "Tata Steel Yard, Pune",
    destination: "Nagpur Fabrication Unit",
    cargoDetails: cargo("Steel coils (ODC)", ["ODC"], 19, 46, "Escort permit required, 48hr lead time"),
    recurrence: recurrence("custom-days", ["Mon", "Wed", "Fri"], "2026-05-15", null, "08:30", 360),
    defaultAssignment: assignment("V1", "D13", "flatbed"),
    rateInfo: rate("perTrip", 37500),
    createdAt: "2026-05-02T09:00:00.000Z",
  },
  {
    id: "SR-2009",
    routeName: "Mumbai–Pune JSW Cement Run",
    clientId: "CLI-1003",
    status: "paused",
    origin: "JSW Cement Plant, Mumbai",
    destination: "Pune Depot",
    cargoDetails: cargo("Bulk cement bags", ["Standard Dry"], 16, 38, "Tarpaulin cover mandatory"),
    recurrence: recurrence("custom-days", ["Mon", "Thu"], "2026-05-20", null, "07:00", 200),
    defaultAssignment: assignment("V6", "D6", "flatbed"),
    rateInfo: rate("perTrip", 15800),
    generationHorizonDays: 14,
    createdAt: "2026-05-10T09:00:00.000Z",
  },
  {
    id: "SR-2010",
    routeName: "Legacy Blue Star Pharma Route",
    clientId: "CLI-1009",
    status: "ended",
    origin: "Blue Star Pharma Plant, Mumbai",
    destination: "Pune Cold Store",
    cargoDetails: cargo("Vaccines (cold chain)", ["Perishable"], 5, 16, "GPS + temp-logger fitted vehicles only"),
    recurrence: recurrence("daily", [], "2026-03-01", "2026-06-30", "06:00", 150),
    defaultAssignment: assignment("V2", "D7", "reefer"),
    rateInfo: rate("perTrip", 9800),
    createdAt: "2026-02-20T09:00:00.000Z",
  },
]

export const initialScheduledRoutes: ScheduledRoute[] = raw.map((r) => ({
  id: r.id,
  routeName: r.routeName,
  clientId: r.clientId,
  status: r.status,
  origin: { address: r.origin, lat: 0, lng: 0 },
  destination: { address: r.destination, lat: 0, lng: 0 },
  cargoDetails: r.cargoDetails,
  recurrence: r.recurrence,
  defaultAssignment: r.defaultAssignment,
  rateInfo: r.rateInfo,
  exceptions: r.exceptions ?? [],
  generationHorizonDays: r.generationHorizonDays ?? 30,
  createdAt: r.createdAt,
  updatedAt: r.createdAt,
  createdBy: "Dispatch Ops",
}))
