import bcrypt from "bcryptjs"
import {
  PrismaClient,
  type Prisma,
  type Ownership,
  type PermitType,
  type ShiftPreference,
  type VehicleStatus,
  type VehicleType,
  type DriverStatus,
  type ClientType,
  type CargoCategory,
  type RecurrencePattern,
  type DayOfWeek,
  type RateBasis,
  type RouteExceptionType,
  type RouteStatus,
  type TripMilestone,
  type TripExceptionType,
  type TripExceptionSeverity,
} from "@prisma/client"

const prisma = new PrismaClient()

const DEMO_PASSWORD = "fleetline123"

// Mirrors frontend/src/types/settings.ts's PermissionModule union and
// frontend/src/lib/mock-data/settings.ts's defaultRoles — kept in lockstep by hand since
// the seed has no import path into the frontend package.
const PERMISSION_MODULES = ["requests", "matching", "fleet", "drivers", "clients", "scheduledRoutes", "tripTracking", "settings"] as const
type PermModule = (typeof PERMISSION_MODULES)[number]
interface ModulePerms {
  view: boolean
  create: boolean
  edit: boolean
  delete: boolean
}

function perms(view: boolean, create: boolean, edit: boolean, del: boolean): ModulePerms {
  return { view, create, edit, delete: del }
}

function allModules(fn: (m: PermModule) => ModulePerms): Record<PermModule, ModulePerms> {
  const out = {} as Record<PermModule, ModulePerms>
  for (const m of PERMISSION_MODULES) out[m] = fn(m)
  return out
}

function toJson(matrix: Record<PermModule, ModulePerms>): Prisma.InputJsonValue {
  return matrix as unknown as Prisma.InputJsonValue
}

function pad(n: number): string {
  return String(n).padStart(2, "0")
}

function toDate(s: string): Date | undefined {
  return s ? new Date(s) : undefined
}

function toOptional(s: string): string | undefined {
  return s || undefined
}

const depots = ["Pune Depot", "Mumbai Hub", "Nashik Yard", "Thane Depot", "Nagpur Hub", "Aurangabad Yard"]
const driverNames = ["Ramesh Kumar", "Suresh Patil", "Imran Shaikh", "Vijay Rao", "Anil More", "Farhan Khan", "Deepak Jadhav", "Ganesh Kale"]

// [name, status, classes, licExp, hazExp, refExp, ovsExp, defExp, dutyToday, dutyWeek, depotIdx, rating, employmentType]
type DriverRow = [string, DriverStatus, string[], string, string, string, string, string, number, number, number, number, string]

const driverRows: DriverRow[] = [
  ["Ramesh Kumar", "onduty", ["HMV"], "2027-01-15", "2026-07-14", "", "", "2027-03-01", 9.75, 52, 0, 4.7, "Full-time"],
  ["Suresh Patil", "idle", ["HMV"], "2028-05-10", "", "", "", "", 3, 28, 1, 4.5, "Full-time"],
  ["Imran Shaikh", "onduty", ["HMV"], "2027-09-22", "", "2027-01-10", "", "", 6, 40, 1, 4.8, "Full-time"],
  ["Vijay Rao", "onleave", ["LMV", "HMV"], "2026-07-30", "", "", "", "", 0, 12, 0, 4.2, "Contract"],
  ["Anil More", "idle", ["LMV"], "2028-02-18", "", "", "", "", 2, 22, 3, 4.3, "Full-time"],
  ["Farhan Khan", "onduty", ["HMV"], "2027-06-11", "2027-02-01", "", "2026-12-20", "", 8.5, 55, 4, 4.6, "Full-time"],
  ["Deepak Jadhav", "onduty", ["HMV"], "2027-11-05", "", "", "", "", 9.9, 48, 0, 4.4, "Full-time"],
  ["Ganesh Kale", "idle", ["HMV"], "2026-08-02", "", "2026-07-20", "", "", 4, 30, 1, 4.9, "Full-time"],
  ["Sanjay Deshmukh", "inactive", ["HMV"], "2026-06-28", "", "", "", "", 0, 0, 2, 3.8, "Contract"],
  ["Prakash Jadeja", "onduty", ["HMV"], "2028-01-20", "2027-05-14", "", "", "", 5.5, 35, 4, 4.7, "Full-time"],
  ["Rohan Mhatre", "idle", ["LMV", "HMV"], "2027-07-22", "", "2027-04-19", "", "", 1, 18, 1, 4.5, "Full-time"],
  ["Kiran Salunke", "onleave", ["HMV"], "2027-05-17", "", "", "", "", 0, 8, 4, 4.1, "Contract"],
  ["Ajay Pawar", "idle", ["HMV"], "2028-09-01", "", "", "2027-01-08", "", 3.5, 26, 3, 4.4, "Full-time"],
  ["Nitin Bhosale", "onduty", ["HMV"], "2026-07-11", "", "", "", "", 7, 44, 0, 4.2, "Full-time"],
  ["Mahesh Gaikwad", "idle", ["LMV"], "2028-07-19", "", "", "", "", 2, 20, 0, 4.0, "Contract"],
  ["Santosh Wagh", "onduty", ["HMV"], "2027-06-30", "2027-03-27", "2027-01-20", "", "", 9.5, 58, 1, 4.8, "Full-time"],
  ["Vinod Chavan", "idle", ["HMV"], "2027-08-14", "", "", "", "", 0, 15, 4, 4.3, "Full-time"],
  ["Amit Shinde", "onduty", ["HMV"], "2026-10-05", "", "", "2026-08-08", "", 6.5, 38, 0, 4.6, "Full-time"],
]

// [regNo, type, status, make, model, year, ownership, maxWeight, maxVolume, l, w, h, cargo,
//  tailLift, gps, tempRange, depotIdx, driverName|null, rcExpiry, insPolicy, insExpiry, fitnessExpiry,
//  permitType, permitExpiry, pucExpiry, lastServiceDate, lastOdo, nextServiceDate, nextKm]
type VehicleRow = [
  string, VehicleType, VehicleStatus, string, string, number, Ownership,
  number, number, number, number, number, string[], boolean, boolean, string,
  number, string | null, string, string, string, string, PermitType, string, string,
  string, number, string, number,
]

const vehicleRows: VehicleRow[] = [
  ["MH-12-AB-1234", "flatbed", "ontrip", "Tata", "LPT 3118", 2021, "Owned", 18, 42, 6.1, 2.4, 0, ["Oversized/ODC", "Fragile"], true, true, "", 0, "Ramesh Kumar", "2027-03-14", "IN-9921", "2026-07-11", "2026-08-02", "National", "2026-12-20", "2026-09-10", "2026-05-18", 148200, "2026-08-18", 165000],
  ["MH-14-CD-5678", "reefer", "maintenance", "Ashok Leyland", "Ecomet 1615", 2020, "Owned", 9, 28, 4.6, 2.1, 2.0, ["Perishable"], true, true, "−18°C to +4°C", 1, null, "2026-11-02", "IN-8830", "2026-07-06", "2026-07-19", "National", "2027-01-15", "2026-08-01", "2026-06-28", 96400, "2026-07-28", 108000],
  ["MH-20-EF-9012", "container", "ontrip", "BharatBenz", "4023 T", 2022, "Leased", 26, 76, 12.2, 2.4, 2.6, ["Standard Dry", "Hazmat"], false, true, "", 4, "Suresh Patil", "2028-01-20", "IN-7745", "2026-09-30", "2026-07-18", "National", "2026-10-05", "2027-02-11", "2026-04-22", 210500, "2026-09-22", 235000],
  ["MH-04-GH-3344", "mini", "idle", "Tata", "Ace Gold", 2023, "Owned", 1, 5, 2.2, 1.5, 1.4, ["Standard Dry"], false, true, "", 0, null, "2028-06-11", "IN-6610", "2026-10-14", "2027-01-09", "State", "2027-03-22", "2026-11-30", "2026-06-02", 41200, "2026-09-02", 55000],
  ["MH-02-JK-7788", "van", "ontrip", "Maruti", "Super Carry", 2022, "Owned", 0.8, 4, 2.0, 1.4, 1.3, ["Standard Dry", "Fragile"], false, true, "", 1, "Imran Shaikh", "2027-09-05", "IN-5521", "2026-12-01", "2026-11-14", "State", "2027-05-18", "2026-10-19", "2026-05-11", 62300, "2026-08-11", 75000],
  ["MH-43-LM-1122", "flatbed", "maintenance", "Eicher", "Pro 3015", 2019, "Contracted", 15, 38, 5.8, 2.3, 0, ["Oversized/ODC"], true, false, "", 2, null, "2026-08-19", "IN-4432", "2026-08-25", "2026-07-09", "National", "2026-11-02", "2026-07-15", "2026-06-19", 178900, "2026-07-19", 190000],
  ["MH-12-NP-5566", "container", "ontrip", "Volvo", "FM 420", 2023, "Leased", 28, 82, 12.2, 2.5, 2.7, ["Standard Dry", "Oversized/ODC"], false, true, "", 0, "Vijay Rao", "2028-04-30", "IN-3390", "2027-02-28", "2027-03-12", "National", "2027-06-01", "2026-12-14", "2026-05-30", 134000, "2026-11-30", 160000],
  ["MH-14-QR-9900", "reefer", "ontrip", "Tata", "Ultra 1918", 2021, "Owned", 11, 32, 5.2, 2.2, 2.1, ["Perishable", "Fragile"], true, true, "0°C to +8°C", 1, "Anil More", "2027-07-22", "IN-2281", "2026-10-08", "2026-12-30", "National", "2027-04-19", "2026-10-25", "2026-06-14", 88700, "2026-09-14", 102000],
  ["MH-04-ST-2233", "mini", "idle", "Mahindra", "Jeeto", 2023, "Owned", 0.7, 3.5, 1.9, 1.3, 1.3, ["Standard Dry"], false, true, "", 3, null, "2028-09-01", "IN-1170", "2026-11-20", "2027-02-15", "State", "2027-01-08", "2026-12-05", "2026-06-25", 28400, "2026-10-25", 42000],
  ["MH-31-UV-4455", "van", "idle", "Force", "Traveller Delivery", 2020, "Contracted", 1.2, 6, 2.6, 1.6, 1.6, ["Standard Dry"], false, false, "", 4, null, "2027-05-17", "IN-0061", "2026-07-25", "2026-09-11", "State", "2027-02-28", "2026-09-19", "2026-04-30", 74100, "2026-08-30", 90000],
  ["MH-12-WX-6677", "flatbed", "idle", "Tata", "Signa 2823", 2022, "Owned", 20, 46, 6.4, 2.5, 0, ["Oversized/ODC", "Fragile", "Hazmat"], true, true, "", 0, null, "2028-02-10", "IN-9952", "2027-01-15", "2027-04-02", "National", "2027-07-20", "2026-11-11", "2026-05-25", 118500, "2026-11-25", 140000],
  ["MH-14-YZ-8899", "reefer", "idle", "Ashok Leyland", "Boss 1315", 2021, "Leased", 8, 24, 4.4, 2.0, 1.9, ["Perishable"], true, true, "−22°C to 0°C", 1, null, "2027-11-28", "IN-8843", "2027-03-05", "2027-01-20", "National", "2027-05-30", "2026-12-20", "2026-06-10", 71200, "2026-12-10", 88000],
  ["MH-20-AC-1010", "container", "idle", "BharatBenz", "2823 R", 2020, "Owned", 24, 72, 9.6, 2.4, 2.6, ["Standard Dry"], false, true, "", 4, null, "2027-08-14", "IN-7756", "2026-12-18", "2026-10-27", "National", "2027-03-11", "2026-10-08", "2026-04-18", 196700, "2026-10-18", 220000],
  ["MH-02-BD-2020", "van", "inactive", "Maruti", "Eeco Cargo", 2018, "Owned", 0.6, 3, 1.7, 1.2, 1.2, ["Standard Dry"], false, false, "", 1, null, "2026-07-30", "IN-6667", "2026-06-28", "2026-07-04", "State", "2026-09-15", "2026-06-30", "2025-12-11", 98200, "2026-06-11", 105000],
  ["MH-31-CE-3030", "mini", "idle", "Tata", "Intra V30", 2023, "Owned", 1.3, 5.5, 2.4, 1.5, 1.5, ["Standard Dry", "Fragile"], false, true, "", 0, null, "2028-07-19", "IN-5578", "2026-11-09", "2027-03-30", "State", "2027-06-14", "2026-12-28", "2026-06-20", 33600, "2026-12-20", 48000],
  ["MH-12-DF-4040", "flatbed", "ontrip", "Eicher", "Pro 6028", 2022, "Leased", 22, 50, 7.2, 2.5, 0, ["Oversized/ODC"], true, true, "", 0, "Farhan Khan", "2028-03-25", "IN-4489", "2027-04-11", "2027-05-19", "National", "2027-08-02", "2026-11-18", "2026-05-19", 102300, "2026-11-19", 128000],
  ["MH-14-EG-5050", "reefer", "ontrip", "Tata", "Ultra T.16", 2021, "Owned", 10, 30, 5.0, 2.1, 2.0, ["Perishable", "Fragile"], true, true, "−18°C to +2°C", 1, "Deepak Jadhav", "2027-06-30", "IN-3391", "2026-10-22", "2027-02-08", "National", "2027-03-27", "2026-10-30", "2026-06-16", 84500, "2026-09-16", 99000],
  ["MH-20-FH-6060", "container", "idle", "Volvo", "FMX 460", 2023, "Leased", 30, 88, 13.6, 2.5, 2.8, ["Standard Dry", "Hazmat", "Oversized/ODC"], false, true, "", 4, null, "2028-08-08", "IN-2202", "2027-05-14", "2027-06-22", "National", "2027-09-10", "2027-01-14", "2026-05-28", 88700, "2027-01-28", 130000],
]

interface ClientContactRow {
  name: string
  designation: string
  phone: string
  email: string
}

function contact(name: string, designation: string, phone: string, email: string): ClientContactRow {
  return { name, designation, phone, email }
}

interface RateCardRow {
  vehicleType: VehicleType
  zone: string
  ratePerKm: number | undefined
  flatRate: number | undefined
  effectiveFrom: string
}

function rate(vehicleType: VehicleType, zone: string, ratePerKm: string, flatRate: string, effectiveFrom: string): RateCardRow {
  return { vehicleType, zone, ratePerKm: ratePerKm ? Number(ratePerKm) : undefined, flatRate: flatRate ? Number(flatRate) : undefined, effectiveFrom }
}

interface ClientRow {
  companyName: string
  clientType: ClientType
  active?: boolean
  city: string
  primaryContact: ClientContactRow
  additionalContacts?: ClientContactRow[]
  gstin: string
  contract?: {
    contractStartDate: string
    contractEndDate: string
    rateCard: RateCardRow[]
    creditTermsDays: number
    preferredVehicleTypes: VehicleType[]
  }
  notes: string
  createdAt: string
}

const stateForCity: Record<string, string> = {
  Mumbai: "Maharashtra",
  Pune: "Maharashtra",
  Nagpur: "Maharashtra",
  Nashik: "Maharashtra",
  Thane: "Maharashtra",
  Bengaluru: "Karnataka",
}

const clientRows: ClientRow[] = [
  {
    companyName: "Reliance Retail",
    clientType: "contracted",
    city: "Mumbai",
    primaryContact: contact("Anil Deshmukh", "Logistics Manager", "+91 98200 12345", "anil.deshmukh@relianceretail.com"),
    additionalContacts: [contact("Sunita Rao", "Regional Ops Lead", "+91 98220 54321", "sunita.rao@relianceretail.com")],
    gstin: "27AABCR1234M1Z5",
    contract: {
      contractStartDate: "2025-04-01",
      contractEndDate: "2026-03-31",
      rateCard: [
        rate("flatbed", "Mumbai–Pune", "", "16500", "2025-04-01"),
        rate("mini", "Intracity Mumbai", "32", "", "2025-04-01"),
        rate("container", "Mumbai–Nagpur", "", "38000", "2025-08-01"),
      ],
      creditTermsDays: 30,
      preferredVehicleTypes: ["flatbed", "mini"],
    },
    notes: "Large retail account. Prefers morning pickups at Bhiwandi warehouse. Escalate delays directly to Anil.",
    createdAt: "2025-03-18T10:00:00.000Z",
  },
  {
    companyName: "Tata Steel",
    clientType: "contracted",
    city: "Pune",
    primaryContact: contact("Vikram Malhotra", "Supply Chain Head", "+91 98230 67890", "vikram.malhotra@tatasteel.com"),
    gstin: "27AABCT5678N1Z2",
    contract: {
      contractStartDate: "2024-10-01",
      contractEndDate: "2026-09-30",
      rateCard: [rate("flatbed", "Pune–Nagpur", "", "37500", "2024-10-01"), rate("container", "JNPT–Pune ICD", "", "29500", "2024-10-01")],
      creditTermsDays: 45,
      preferredVehicleTypes: ["flatbed", "container"],
    },
    notes: "ODC/heavy steel coil loads. Requires escort permit lead time of 48 hrs for oversized moves.",
    createdAt: "2024-09-22T10:00:00.000Z",
  },
  {
    companyName: "JSW Cement",
    clientType: "contracted",
    city: "Nagpur",
    primaryContact: contact("Rajesh Menon", "Dispatch Coordinator", "+91 98330 11223", "rajesh.menon@jswcement.in"),
    gstin: "27AABCJ4321P1Z8",
    contract: {
      contractStartDate: "2025-01-15",
      contractEndDate: "2026-01-14",
      rateCard: [rate("flatbed", "Mumbai–Pune", "", "15800", "2025-01-15"), rate("flatbed", "Nagpur–Mumbai", "", "42000", "2025-01-15")],
      creditTermsDays: 30,
      preferredVehicleTypes: ["flatbed"],
    },
    notes: "Bulk cement bags, tarpaulin cover mandatory. Weekend deliveries not accepted.",
    createdAt: "2025-01-05T10:00:00.000Z",
  },
  {
    companyName: "BigBasket",
    clientType: "contracted",
    city: "Mumbai",
    primaryContact: contact("Kavita Iyer", "Fleet Coordinator", "+91 98440 22334", "kavita.iyer@bigbasket.com"),
    additionalContacts: [contact("Arjun Mehta", "Warehouse Manager", "+91 98441 55667", "arjun.mehta@bigbasket.com")],
    gstin: "27AABCB8765Q1Z1",
    contract: {
      contractStartDate: "2025-06-01",
      contractEndDate: "2026-05-31",
      rateCard: [rate("reefer", "Nashik–Mumbai", "", "9500", "2025-06-01"), rate("reefer", "Intracity Mumbai", "38", "", "2025-06-01")],
      creditTermsDays: 15,
      preferredVehicleTypes: ["reefer"],
    },
    notes: "Cold-chain produce, temperature logs required on every trip. High-frequency daily runs.",
    createdAt: "2025-05-20T10:00:00.000Z",
  },
  {
    companyName: "Amazon Logistics",
    clientType: "contracted",
    city: "Pune",
    primaryContact: contact("Deepa Krishnan", "Regional Transport Manager", "+91 98550 33445", "deepa.krishnan@amazon.com"),
    additionalContacts: [
      contact("Rohan Kapoor", "Ops Associate", "+91 98551 66778", "rohan.kapoor@amazon.com"),
      contact("Neha Bhatt", "Billing Contact", "+91 98552 99001", "neha.bhatt@amazon.com"),
    ],
    gstin: "27AABCA2468R1Z6",
    contract: {
      contractStartDate: "2024-04-01",
      contractEndDate: "2026-03-31",
      rateCard: [
        rate("mini", "Pune Local", "26", "", "2024-04-01"),
        rate("van", "Pune–Kharadi", "", "5200", "2025-01-01"),
        rate("mini", "Pune–Pimpri", "", "4900", "2024-04-01"),
      ],
      creditTermsDays: 30,
      preferredVehicleTypes: ["mini", "van"],
    },
    notes: "Highest-volume account — last-mile parcel network. POD photo mandatory on every drop.",
    createdAt: "2024-03-10T10:00:00.000Z",
  },
  {
    companyName: "DMart",
    clientType: "contracted",
    city: "Nashik",
    primaryContact: contact("Suresh Reddy", "Store Ops Manager", "+91 98660 44556", "suresh.reddy@dmart.in"),
    gstin: "27AABCD1357S1Z3",
    contract: {
      contractStartDate: "2025-02-01",
      contractEndDate: "2026-01-31",
      rateCard: [rate("flatbed", "Nashik–Pune", "", "19800", "2025-02-01")],
      creditTermsDays: 30,
      preferredVehicleTypes: ["flatbed"],
    },
    notes: "Recurring weekly restock route Nashik → Pune. Fixed Tuesday/Friday pickup slots.",
    createdAt: "2025-01-22T10:00:00.000Z",
  },
  {
    companyName: "Amul Dairy",
    clientType: "contracted",
    city: "Mumbai",
    primaryContact: contact("Ananya Ghosh", "Cold Chain Lead", "+91 98770 55667", "ananya.ghosh@amul.coop"),
    gstin: "27AABCA9753T1Z9",
    contract: {
      contractStartDate: "2025-05-01",
      contractEndDate: "2026-04-30",
      rateCard: [rate("reefer", "Mumbai–Pune", "", "9000", "2025-05-01"), rate("reefer", "Bhiwandi–Pune DC", "", "8600", "2025-05-01")],
      creditTermsDays: 15,
      preferredVehicleTypes: ["reefer"],
    },
    notes: "Dairy — strict −4°C to +4°C cold chain. SLA breach triggers automatic client escalation.",
    createdAt: "2025-04-14T10:00:00.000Z",
  },
  {
    companyName: "CONCOR",
    clientType: "contracted",
    city: "Pune",
    primaryContact: contact("Karan Shah", "Terminal Manager", "+91 98880 66778", "karan.shah@concorindia.co.in"),
    gstin: "27AABCC6420U1Z4",
    contract: {
      contractStartDate: "2024-07-01",
      contractEndDate: "2026-06-30",
      rateCard: [rate("container", "Pune–JNPT", "", "28000", "2024-07-01"), rate("container", "JNPT–Nagpur", "", "45500", "2025-03-01")],
      creditTermsDays: 45,
      preferredVehicleTypes: ["container"],
    },
    notes: "Container corp — export/import 20ft & 40ft moves. Requires valid customs docs before dispatch.",
    createdAt: "2024-06-15T10:00:00.000Z",
  },
  {
    companyName: "Blue Star Pharma",
    clientType: "contracted",
    city: "Mumbai",
    primaryContact: contact("Pooja Agarwal", "Compliance & Logistics", "+91 98990 77889", "pooja.agarwal@bluestarpharma.com"),
    gstin: "27AABCB3141V1Z7",
    contract: {
      contractStartDate: "2025-03-01",
      contractEndDate: "2026-02-28",
      rateCard: [rate("reefer", "Mumbai–Pune", "", "9800", "2025-03-01")],
      creditTermsDays: 30,
      preferredVehicleTypes: ["reefer"],
    },
    notes: "Vaccines / cold-chain pharma. Only GPS + temp-logger fitted vehicles are permitted.",
    createdAt: "2025-02-11T10:00:00.000Z",
  },
  {
    companyName: "Flipkart",
    clientType: "adhoc",
    city: "Pune",
    primaryContact: contact("Rahul Verma", "Regional Logistics", "+91 99001 88990", "rahul.verma@flipkart.com"),
    gstin: "27AABCF9630W1Z0",
    notes: "Books ad-hoc capacity during sale events. Volumes spike heavily around festive season.",
    createdAt: "2025-09-02T10:00:00.000Z",
  },
  {
    companyName: "Zepto",
    clientType: "adhoc",
    city: "Pune",
    primaryContact: contact("Ishita Kulkarni", "City Ops Lead", "+91 99112 99001", "ishita.kulkarni@zeptonow.com"),
    gstin: "27AABCZ8520X1Z8",
    notes: "Quick-commerce, frozen/chilled parcels. Books single trips same-day via app, no standing contract yet.",
    createdAt: "2025-11-19T10:00:00.000Z",
  },
  {
    companyName: "Swiggy Instamart",
    clientType: "adhoc",
    city: "Pune",
    primaryContact: contact("Manish Trivedi", "Dark Store Ops", "+91 99223 00112", "manish.trivedi@swiggy.in"),
    gstin: "27AABCS7419Y1Z6",
    notes: "Recurring but not yet contracted — evaluating a standing rate card for Q1.",
    createdAt: "2025-10-08T10:00:00.000Z",
  },
  {
    companyName: "Porter",
    clientType: "adhoc",
    city: "Mumbai",
    primaryContact: contact("Farhan Ansari", "Partner Onboarding", "+91 99334 11223", "farhan.ansari@porter.in"),
    gstin: "27AABCP2583Z1Z1",
    notes: "Aggregator platform — books overflow capacity. Settles per-trip, no fixed rate card.",
    createdAt: "2025-06-30T10:00:00.000Z",
  },
  {
    companyName: "Gateway Distriparks",
    clientType: "adhoc",
    city: "Thane",
    primaryContact: contact("Sameer Joshi", "Yard Manager", "+91 99445 22334", "sameer.joshi@gatewaydp.com"),
    gstin: "27AABCG1974A1Z3",
    notes: "Hazmat container moves — Class 3 certification required on assigned vehicle & driver.",
    createdAt: "2025-08-25T10:00:00.000Z",
  },
  {
    companyName: "Nykaa Fashion",
    clientType: "adhoc",
    active: false,
    city: "Bengaluru",
    primaryContact: contact("Tanvi Oberoi", "Logistics Executive", "+91 99556 33445", "tanvi.oberoi@nykaafashion.com"),
    gstin: "29AABCN8642B1Z5",
    notes: "Onboarded for a pilot corridor that hasn't shipped yet. No requests placed so far.",
    createdAt: "2026-06-20T10:00:00.000Z",
  },
]

// Maps the placeholder client ids used by the original frontend mock (lib/mock-data/scheduled-routes.ts)
// to the real seeded client companyNames above — both mock sources share the same CLI-100X numbering.
const clientNameByMockId: Record<string, string> = {
  "CLI-1001": "Reliance Retail",
  "CLI-1002": "Tata Steel",
  "CLI-1003": "JSW Cement",
  "CLI-1004": "BigBasket",
  "CLI-1005": "Amazon Logistics",
  "CLI-1006": "DMart",
  "CLI-1007": "Amul Dairy",
  "CLI-1008": "CONCOR",
  "CLI-1009": "Blue Star Pharma",
  "CLI-1010": "Flipkart",
  "CLI-1011": "Zepto",
  "CLI-1012": "Swiggy Instamart",
  "CLI-1013": "Porter",
  "CLI-1014": "Gateway Distriparks",
  "CLI-1015": "Nykaa Fashion",
}

interface RouteExceptionRow {
  date: string
  type: RouteExceptionType
  reason: string
  newDepartureTime?: string
  substituteVehicleType?: VehicleType
}

interface ScheduledRouteRow {
  routeName: string
  mockClientId: string
  status: RouteStatus
  originAddress: string
  destAddress: string
  cargoType: string
  cargoCategories: CargoCategory[]
  cargoWeight: number
  cargoVolume: number
  specialHandlingNotes?: string
  recurrencePattern: RecurrencePattern
  daysOfWeek: DayOfWeek[]
  recurrenceStartDate: string
  recurrenceEndDate?: string
  departureTime: string
  estimatedDurationMinutes: number
  fallbackVehicleType: VehicleType
  rateBasis: RateBasis
  rate: number
  generationHorizonDays?: number
  exceptions?: RouteExceptionRow[]
  createdAt: string
}

const scheduledRouteRows: ScheduledRouteRow[] = [
  {
    routeName: "Bhiwandi–Pune DC Daily Run",
    mockClientId: "CLI-1001",
    status: "active",
    originAddress: "Bhiwandi Warehouse, Thane",
    destAddress: "Pune Distribution Center, Wagholi",
    cargoType: "Packaged FMCG goods",
    cargoCategories: ["StandardDry"],
    cargoWeight: 8,
    cargoVolume: 24,
    specialHandlingNotes: "Shrink-wrapped pallets",
    recurrencePattern: "daily",
    daysOfWeek: [],
    recurrenceStartDate: "2026-04-01",
    departureTime: "08:00",
    estimatedDurationMinutes: 180,
    fallbackVehicleType: "flatbed",
    rateBasis: "perTrip",
    rate: 16500,
    exceptions: [{ date: "2026-08-15", type: "reschedule", reason: "Independence Day — depot opens late", newDepartureTime: "11:00" }],
    createdAt: "2026-03-20T09:00:00.000Z",
  },
  {
    routeName: "JNPT–Pune ICD Container Shuttle",
    mockClientId: "CLI-1008",
    status: "active",
    originAddress: "JNPT Terminal, Navi Mumbai",
    destAddress: "Pune ICD, Dighi",
    cargoType: "Export/import 40ft container",
    cargoCategories: ["StandardDry"],
    cargoWeight: 22,
    cargoVolume: 68,
    specialHandlingNotes: "Customs-cleared containers only",
    recurrencePattern: "weekly",
    daysOfWeek: ["Mon", "Wed", "Fri"],
    recurrenceStartDate: "2026-04-15",
    departureTime: "06:00",
    estimatedDurationMinutes: 240,
    fallbackVehicleType: "container",
    rateBasis: "perTrip",
    rate: 28000,
    createdAt: "2026-04-02T09:00:00.000Z",
  },
  {
    routeName: "Nashik–Pune Weekly Restock",
    mockClientId: "CLI-1006",
    status: "active",
    originAddress: "Nashik Fulfillment Center",
    destAddress: "Pune Retail Hub",
    cargoType: "Palletized FMCG",
    cargoCategories: ["StandardDry"],
    cargoWeight: 14,
    cargoVolume: 40,
    specialHandlingNotes: "Tuesday/Friday fixed slots",
    recurrencePattern: "customDays",
    daysOfWeek: ["Tue", "Fri"],
    recurrenceStartDate: "2026-05-01",
    departureTime: "09:00",
    estimatedDurationMinutes: 210,
    fallbackVehicleType: "flatbed",
    rateBasis: "perTrip",
    rate: 19800,
    createdAt: "2026-04-22T09:00:00.000Z",
  },
  {
    routeName: "Mumbai–Pune Cold Chain Daily",
    mockClientId: "CLI-1007",
    status: "active",
    originAddress: "Amul Cold Store, Bhiwandi",
    destAddress: "Pune Distribution Center",
    cargoType: "Dairy (chilled)",
    cargoCategories: ["Perishable"],
    cargoWeight: 9,
    cargoVolume: 30,
    specialHandlingNotes: "−4°C to +4°C cold chain, SLA critical",
    recurrencePattern: "daily",
    daysOfWeek: [],
    recurrenceStartDate: "2026-05-01",
    departureTime: "05:30",
    estimatedDurationMinutes: 150,
    fallbackVehicleType: "reefer",
    rateBasis: "perTrip",
    rate: 9000,
    createdAt: "2026-04-25T09:00:00.000Z",
  },
  {
    routeName: "Nashik–Mumbai Cold-Chain Produce Run",
    mockClientId: "CLI-1004",
    status: "active",
    originAddress: "Nashik Produce Warehouse",
    destAddress: "Mumbai Dark Store, Andheri",
    cargoType: "Fresh produce (chilled)",
    cargoCategories: ["Perishable"],
    cargoWeight: 7,
    cargoVolume: 22,
    recurrencePattern: "daily",
    daysOfWeek: [],
    recurrenceStartDate: "2026-04-10",
    departureTime: "04:00",
    estimatedDurationMinutes: 200,
    fallbackVehicleType: "reefer",
    rateBasis: "perTrip",
    rate: 9500,
    exceptions: [{ date: "2026-07-15", type: "skip", reason: "Vehicle scheduled for reefer unit service that morning" }],
    createdAt: "2026-04-01T09:00:00.000Z",
  },
  {
    routeName: "Pune Local Parcel Circuit",
    mockClientId: "CLI-1005",
    status: "active",
    originAddress: "Pune Sortation Center, Kharadi",
    destAddress: "Pune Local (multi-stop)",
    cargoType: "Last-mile parcels",
    cargoCategories: ["StandardDry"],
    cargoWeight: 1.2,
    cargoVolume: 6,
    recurrencePattern: "daily",
    daysOfWeek: [],
    recurrenceStartDate: "2026-04-01",
    departureTime: "10:00",
    estimatedDurationMinutes: 90,
    fallbackVehicleType: "mini",
    rateBasis: "perKm",
    rate: 26,
    exceptions: [{ date: "2026-07-20", type: "substituteVehicle", reason: "Primary vehicle booked for scheduled maintenance", substituteVehicleType: "mini" }],
    createdAt: "2026-03-25T09:00:00.000Z",
  },
  {
    routeName: "Pune–Kharadi Van Route",
    mockClientId: "CLI-1005",
    status: "active",
    originAddress: "Pune Sortation Center, Kharadi",
    destAddress: "Kharadi IT Park Cluster",
    cargoType: "Parcels",
    cargoCategories: ["StandardDry"],
    cargoWeight: 0.8,
    cargoVolume: 4,
    recurrencePattern: "customDays",
    daysOfWeek: ["Mon", "Wed", "Fri"],
    recurrenceStartDate: "2026-05-10",
    departureTime: "14:00",
    estimatedDurationMinutes: 60,
    fallbackVehicleType: "van",
    rateBasis: "perTrip",
    rate: 5200,
    createdAt: "2026-04-28T09:00:00.000Z",
  },
  {
    routeName: "Pune–Nagpur ODC Steel Run",
    mockClientId: "CLI-1002",
    status: "active",
    originAddress: "Tata Steel Yard, Pune",
    destAddress: "Nagpur Fabrication Unit",
    cargoType: "Steel coils (ODC)",
    cargoCategories: ["ODC"],
    cargoWeight: 19,
    cargoVolume: 46,
    specialHandlingNotes: "Escort permit required, 48hr lead time",
    recurrencePattern: "customDays",
    daysOfWeek: ["Mon", "Wed", "Fri"],
    recurrenceStartDate: "2026-05-15",
    departureTime: "08:30",
    estimatedDurationMinutes: 360,
    fallbackVehicleType: "flatbed",
    rateBasis: "perTrip",
    rate: 37500,
    createdAt: "2026-05-02T09:00:00.000Z",
  },
  {
    routeName: "Mumbai–Pune JSW Cement Run",
    mockClientId: "CLI-1003",
    status: "paused",
    originAddress: "JSW Cement Plant, Mumbai",
    destAddress: "Pune Depot",
    cargoType: "Bulk cement bags",
    cargoCategories: ["StandardDry"],
    cargoWeight: 16,
    cargoVolume: 38,
    specialHandlingNotes: "Tarpaulin cover mandatory",
    recurrencePattern: "customDays",
    daysOfWeek: ["Mon", "Thu"],
    recurrenceStartDate: "2026-05-20",
    departureTime: "07:00",
    estimatedDurationMinutes: 200,
    fallbackVehicleType: "flatbed",
    rateBasis: "perTrip",
    rate: 15800,
    generationHorizonDays: 14,
    createdAt: "2026-05-10T09:00:00.000Z",
  },
  {
    routeName: "Legacy Blue Star Pharma Route",
    mockClientId: "CLI-1009",
    status: "ended",
    originAddress: "Blue Star Pharma Plant, Mumbai",
    destAddress: "Pune Cold Store",
    cargoType: "Vaccines (cold chain)",
    cargoCategories: ["Perishable"],
    cargoWeight: 5,
    cargoVolume: 16,
    specialHandlingNotes: "GPS + temp-logger fitted vehicles only",
    recurrencePattern: "daily",
    daysOfWeek: [],
    recurrenceStartDate: "2026-03-01",
    recurrenceEndDate: "2026-06-30",
    departureTime: "06:00",
    estimatedDurationMinutes: 150,
    fallbackVehicleType: "reefer",
    rateBasis: "perTrip",
    rate: 9800,
    createdAt: "2026-02-20T09:00:00.000Z",
  },
]

function todayAt(hh: number, mm: number): Date {
  const d = new Date()
  d.setHours(hh, mm, 0, 0)
  return d
}

interface TripExceptionRow {
  type: TripExceptionType
  severity: TripExceptionSeverity
  description: string
  suggestion: string
  raisedMin: number
  resolvedMin?: number
}

interface TripRow {
  clientName: string
  vehicleRegNo: string
  driverName: string
  contactPerson: string
  phone: string
  category: CargoCategory
  cargoDesc: string
  weight: number
  origin: string
  dest: string
  milestone: TripMilestone
  plannedHH: number
  plannedMM: number
  deltaMin: number
  lastUpdateMin: number
  exception?: TripExceptionRow
}

const tripRows: TripRow[] = [
  {
    clientName: "Tata Steel",
    vehicleRegNo: "MH-12-AB-1234",
    driverName: "Ramesh Kumar",
    contactPerson: "Vikram Malhotra",
    phone: "+91 98230 67890",
    category: "ODC",
    cargoDesc: "Steel coils (ODC)",
    weight: 19,
    origin: "Tata Steel Yard, Pune",
    dest: "Nagpur Fabrication Unit",
    milestone: "transit",
    plannedHH: 14,
    plannedMM: 0,
    deltaMin: 25,
    lastUpdateMin: 12,
  },
  {
    clientName: "CONCOR",
    vehicleRegNo: "MH-20-EF-9012",
    driverName: "Suresh Patil",
    contactPerson: "Karan Shah",
    phone: "+91 98880 66778",
    category: "StandardDry",
    cargoDesc: "Export 40ft container",
    weight: 22,
    origin: "Pune ICD, Dighi",
    dest: "JNPT Terminal, Navi Mumbai",
    milestone: "transit",
    plannedHH: 15,
    plannedMM: 0,
    deltaMin: 5,
    lastUpdateMin: 6,
    exception: {
      type: "deviation",
      severity: "warning",
      description: "Vehicle deviated ~4 km from the optimal route near Chembur — likely avoiding a road closure.",
      suggestion: "Minor deviation, ETA impact negligible. Monitor; no action required.",
      raisedMin: 120,
      resolvedMin: 78,
    },
  },
  {
    clientName: "Amazon Logistics",
    vehicleRegNo: "MH-02-JK-7788",
    driverName: "Imran Shaikh",
    contactPerson: "Deepa Krishnan",
    phone: "+91 98550 33445",
    category: "StandardDry",
    cargoDesc: "Last-mile parcels",
    weight: 0.8,
    origin: "Pune Sortation Center, Kharadi",
    dest: "Kharadi IT Park Cluster",
    milestone: "drop",
    plannedHH: 13,
    plannedMM: 15,
    deltaMin: -5,
    lastUpdateMin: 2,
  },
  {
    clientName: "Gateway Distriparks",
    vehicleRegNo: "MH-12-NP-5566",
    driverName: "Vijay Rao",
    contactPerson: "Sameer Joshi",
    phone: "+91 99445 22334",
    category: "Hazmat",
    cargoDesc: "Hazmat container (Class 3)",
    weight: 28,
    origin: "Thane",
    dest: "Surat",
    milestone: "pickup",
    plannedHH: 17,
    plannedMM: 30,
    deltaMin: 0,
    lastUpdateMin: 5,
    exception: {
      type: "delay",
      severity: "warning",
      description: "Hazmat container trip slipping behind schedule after a mandatory inspection stop at the state border.",
      suggestion: "Delay is within tolerance for this lane. Send an automated ETA update to the client; no action needed unless it worsens.",
      raisedMin: 47,
    },
  },
  {
    clientName: "Zepto",
    vehicleRegNo: "MH-14-QR-9900",
    driverName: "Anil More",
    contactPerson: "Ishita Kulkarni",
    phone: "+91 99112 99001",
    category: "Perishable",
    cargoDesc: "Frozen foods",
    weight: 11,
    origin: "Pune",
    dest: "Mumbai",
    milestone: "pickup",
    plannedHH: 12,
    plannedMM: 0,
    deltaMin: 20,
    lastUpdateMin: 6,
    exception: {
      type: "unresponsive",
      severity: "warning",
      description: "No GPS ping or status update from the driver in 35 minutes. Last known location was on-route near Kalyan.",
      suggestion: "Attempt to call the driver. If unreachable within 15 min, escalate to the depot supervisor and consider a welfare check.",
      raisedMin: 22,
    },
  },
  {
    clientName: "JSW Cement",
    vehicleRegNo: "MH-12-DF-4040",
    driverName: "Farhan Khan",
    contactPerson: "Rajesh Menon",
    phone: "+91 98330 11223",
    category: "StandardDry",
    cargoDesc: "Bulk cement bags",
    weight: 22,
    origin: "JSW Cement Plant, Mumbai",
    dest: "Pune Depot",
    milestone: "transit",
    plannedHH: 17,
    plannedMM: 0,
    deltaMin: 130,
    lastUpdateMin: 63,
    exception: {
      type: "breakdown",
      severity: "critical",
      description: "Driver reported a flat tyre near Panvel toll plaza. Awaiting roadside assistance; ETA delayed by ~1.5 hrs. Cargo unaffected.",
      suggestion: "Consider notifying client of revised ETA now. If delay exceeds 2 hrs, reassign a nearby idle vehicle to protect the delivery window.",
      raisedMin: 63,
    },
  },
  {
    clientName: "Blue Star Pharma",
    vehicleRegNo: "MH-14-EG-5050",
    driverName: "Deepak Jadhav",
    contactPerson: "Pooja Agarwal",
    phone: "+91 98990 77889",
    category: "Perishable",
    cargoDesc: "Vaccines (cold chain)",
    weight: 10,
    origin: "Mumbai",
    dest: "Pune",
    milestone: "transit",
    plannedHH: 13,
    plannedMM: 0,
    deltaMin: 90,
    lastUpdateMin: 4,
    exception: {
      type: "delay",
      severity: "critical",
      description: "Cold-chain shipment running 90 min late due to heavy congestion on the Expressway. Temperature holding within range, but delivery SLA at risk.",
      suggestion: "Notify the client proactively — pharma SLAs are strict. Reefer temp is stable, so no reassignment needed unless delay grows past 2 hrs.",
      raisedMin: 34,
    },
  },
]

async function main() {
  // Company Profile fields are always overwritten on re-seed (same convention as roles/users
  // below) so the demo org's Settings > Company Profile tab shows realistic filled-in data.
  const companyProfile = {
    logoUrl: "",
    registeredAddress: "Plot 14, MIDC Industrial Area, Bhosari, Pune, Maharashtra 411026",
    gstin: "27AABCF1234M1Z5",
    contactEmail: "ops@fleetline.in",
    contactPhone: "+91 20 4567 8900",
    businessHoursStart: "09:00",
    businessHoursEnd: "19:00",
    timezone: "Asia/Kolkata",
    defaultCurrency: "INR",
  }
  const existingOrganization = await prisma.organization.findFirst({ where: { companyName: "Fleetline Demo" } })
  const organization = existingOrganization
    ? await prisma.organization.update({ where: { id: existingOrganization.id }, data: companyProfile })
    : await prisma.organization.create({
        data: {
          companyName: "Fleetline Demo",
          industry: "Logistics",
          size: "SIZE_11_50",
          country: "India",
          subscriptionStatus: "active",
          plan: "Growth",
          ...companyProfile,
        },
      })
  const organizationId = organization.id

interface RoleRow {
  name: string
  description: string
  permissions: Record<PermModule, ModulePerms>
}

const roleRows: RoleRow[] = [
  { name: "Super Admin", description: "Full access to every module, including Settings and hard-constraint overrides.", permissions: allModules(() => perms(true, true, true, true)) },
  {
    name: "Dispatcher",
    description: "Day-to-day dispatch operations — requests, matching, tracking. Read-only on Settings.",
    permissions: allModules((m) => (m === "settings" ? perms(true, false, false, false) : perms(true, true, true, false))),
  },
  {
    name: "Ops Manager",
    description: "Full operational control including Fleet, Drivers and Clients. Read-only on Settings.",
    permissions: allModules((m) => (m === "settings" ? perms(true, false, false, false) : perms(true, true, true, true))),
  },
  {
    name: "Viewer",
    description: "Read-only access across all modules. Cannot create, edit, delete, or open Settings.",
    permissions: allModules((m) => (m === "settings" ? perms(false, false, false, false) : perms(true, false, false, false))),
  },
]

// Roles/users are upserted with `update` always overwriting description/permissions/password
// (unlike the rest of this script's create-if-missing entities) — this seed is the source of
// truth for the demo roster's baseline auth state, including fixing up any stale data from
// before real auth existed (e.g. the placeholder password hash / {all:true} permissions blob
// this org was originally seeded with).
const roleIdByName = new Map<string, string>()
for (const row of roleRows) {
  const role = await prisma.role.upsert({
    where: { organizationId_name: { organizationId, name: row.name } },
    update: { description: row.description, permissions: toJson(row.permissions) },
    create: { organizationId, name: row.name, description: row.description, isSystemRole: true, permissions: toJson(row.permissions) },
  })
  roleIdByName.set(row.name, role.id)
}

interface UserRow {
  name: string
  email: string
  roleName: string
  status: "active" | "inactive" | "invited"
  lastLogin: string | null
}

const userRows: UserRow[] = [
  { name: "Priya Deshmukh", email: "priya.deshmukh@fleetline.in", roleName: "Super Admin", status: "active", lastLogin: "2026-07-08T09:12:00" },
  { name: "Rahul Kagne", email: "rahul.kagne@fleetline.in", roleName: "Dispatcher", status: "active", lastLogin: "2026-07-08T08:45:00" },
  { name: "Sneha Kulkarni", email: "sneha.kulkarni@fleetline.in", roleName: "Dispatcher", status: "active", lastLogin: "2026-07-07T19:20:00" },
  { name: "Vikram Oak", email: "vikram.oak@fleetline.in", roleName: "Ops Manager", status: "active", lastLogin: "2026-07-06T11:05:00" },
  { name: "Ananya Joshi", email: "ananya.joshi@fleetline.in", roleName: "Viewer", status: "inactive", lastLogin: "2026-06-18T14:30:00" },
  { name: "Kunal Bhosale", email: "kunal.bhosale@fleetline.in", roleName: "Dispatcher", status: "invited", lastLogin: null },
]

const demoPasswordHash = await bcrypt.hash(DEMO_PASSWORD, 10)
let userId = ""
for (const row of userRows) {
  // Kunal stays "invited" — never a valid bcrypt hash, matching the real invite flow's
  // placeholder (see INVITE_PLACEHOLDER_HASH in src/routes/users.ts) until he accepts.
  const passwordHash = row.status === "invited" ? "invite-pending" : demoPasswordHash
  const roleId = roleIdByName.get(row.roleName)!
  const lastLogin = row.lastLogin ? new Date(row.lastLogin) : null

  const user = await prisma.user.upsert({
    where: { email: row.email },
    update: { name: row.name, passwordHash, roleId, status: row.status, lastLogin },
    create: { organizationId, name: row.name, email: row.email, passwordHash, roleId, status: row.status, lastLogin },
  })
  if (row.email === "priya.deshmukh@fleetline.in") userId = user.id
}

  const driverIdByName = new Map<string, string>()

  for (let i = 0; i < driverRows.length; i++) {
    const [name, status, classes, licenseExpiry, hazmatExpiry, refrigeratedExpiry, oversizedExpiry, defensiveExpiry, dutyToday, dutyWeek, depotIdx, rating, employmentType] =
      driverRows[i]
    const parts = name.split(" ")
    const empId = `DRV-${pad(1001 + i)}`
    const phone = `+91 ${90000 + ((i * 137) % 9999)} ${pad((i * 71) % 100)}${pad((i * 53) % 100)}${pad((i * 29) % 10)}`

    const driver = await prisma.driver.upsert({
      where: { empId },
      update: {},
      create: {
        name,
        empId,
        phone,
        status,
        employmentType,
        organizationId,
        depot: depots[depotIdx],
        emergency: `Contact ${parts[0]} · +91 98${pad(i % 100)} ${pad((i * 7) % 100)}000`,
        address: `${12 + i}, Sector ${1 + (i % 9)}, ${depots[depotIdx].split(" ")[0]}`,
        doj: new Date(`${2018 + (i % 7)}-${pad(1 + (i % 12))}-${pad(1 + ((i * 3) % 27))}`),
        classes,
        licenseNo: `MH${pad(2 + (i % 20))} ${20180000000 + i * 33711}`,
        authority: "Maharashtra RTO",
        licenseExpiry: toDate(licenseExpiry),
        hazmatExpiry: toDate(hazmatExpiry),
        refrigeratedExpiry: toDate(refrigeratedExpiry),
        oversizedExpiry: toDate(oversizedExpiry),
        defensiveExpiry: toDate(defensiveExpiry),
        dutyToday,
        dutyWeek,
        shiftPref: (["Day", "Night", "Rotating", "Flexible"] as ShiftPreference[])[i % 4],
        rating,
      },
    })
    driverIdByName.set(name, driver.id)
  }

  const vehicleIdByRegNo = new Map<string, string>()
  const vehicleRegNoByType = new Map<VehicleType, string[]>()

  for (const row of vehicleRows) {
    const [
      regNo, type, status, make, model, year, ownership, maxWeight, maxVolume, length, width, height, cargo,
      tailLift, gps, tempRange, depotIdx, driverName, rcExpiry, insPolicy, insExpiry, fitnessExpiry,
      permitType, permitExpiry, pucExpiry, lastServiceDate, lastOdo, nextServiceDate, nextKm,
    ] = row

    const vehicle = await prisma.vehicle.upsert({
      where: { regNo },
      update: {},
      create: {
        regNo,
        type,
        status,
        make,
        model,
        year,
        ownership,
        organizationId,
        maxWeight,
        maxVolume,
        length,
        width,
        height,
        cargo,
        tailLift,
        gps,
        tempRange: toOptional(tempRange),
        location: depots[depotIdx],
        driverId: driverName ? driverIdByName.get(driverName) : undefined,
        rcExpiry: toDate(rcExpiry),
        insPolicy: toOptional(insPolicy),
        insExpiry: toDate(insExpiry),
        fitnessExpiry: toDate(fitnessExpiry),
        permitType,
        permitExpiry: toDate(permitExpiry),
        pucExpiry: toDate(pucExpiry),
        lastServiceDate: toDate(lastServiceDate),
        lastOdo,
        nextServiceDate: toDate(nextServiceDate),
        nextKm,
      },
    })
    vehicleIdByRegNo.set(regNo, vehicle.id)
    vehicleRegNoByType.set(type, [...(vehicleRegNoByType.get(type) ?? []), regNo])
  }

  const clientIdByName = new Map<string, string>()

  for (const row of clientRows) {
    const existing = await prisma.client.findFirst({ where: { organizationId, companyName: row.companyName }, select: { id: true } })
    if (existing) {
      clientIdByName.set(row.companyName, existing.id)
      continue
    }

    const client = await prisma.client.create({
      data: {
        organizationId,
        companyName: row.companyName,
        clientType: row.clientType,
        status: row.active === false ? "inactive" : "active",
        primaryContactName: row.primaryContact.name,
        primaryContactDesignation: toOptional(row.primaryContact.designation),
        primaryContactPhone: row.primaryContact.phone,
        primaryContactEmail: toOptional(row.primaryContact.email),
        billingAddress: `${row.companyName} — Regional Office, ${row.city}, ${stateForCity[row.city] ?? "Maharashtra"}`,
        gstin: row.gstin,
        notes: toOptional(row.notes),
        additionalContacts: {
          create: (row.additionalContacts ?? []).map((c) => ({
            name: c.name,
            designation: toOptional(c.designation),
            phone: c.phone,
            email: toOptional(c.email),
          })),
        },
        contract: row.contract
          ? {
              create: {
                contractStartDate: toDate(row.contract.contractStartDate)!,
                contractEndDate: toDate(row.contract.contractEndDate),
                creditTermsDays: row.contract.creditTermsDays,
                preferredVehicleTypes: row.contract.preferredVehicleTypes,
                rateCard: {
                  create: row.contract.rateCard.map((r) => ({
                    vehicleType: r.vehicleType,
                    zone: r.zone,
                    ratePerKm: r.ratePerKm,
                    flatRate: r.flatRate,
                    effectiveFrom: toDate(r.effectiveFrom)!,
                  })),
                },
              },
            }
          : undefined,
        createdAt: new Date(row.createdAt),
      },
    })
    clientIdByName.set(row.companyName, client.id)
  }

  const driverIds = [...driverIdByName.values()]
  function pickVehicleId(type: VehicleType, exclude?: string): string | undefined {
    const candidates = (vehicleRegNoByType.get(type) ?? []).filter((regNo) => regNo !== exclude)
    const regNo = candidates[0] ?? vehicleRegNoByType.get(type)?.[0]
    return regNo ? vehicleIdByRegNo.get(regNo) : undefined
  }

  let routeSeq = 0
  for (const row of scheduledRouteRows) {
    const existing = await prisma.scheduledRoute.findFirst({ where: { organizationId, routeName: row.routeName }, select: { id: true } })
    if (existing) continue

    const clientName = clientNameByMockId[row.mockClientId]
    const clientId = clientName ? clientIdByName.get(clientName) : undefined
    if (!clientId) continue

    const defaultVehicleId = pickVehicleId(row.fallbackVehicleType)
    const defaultDriverId = driverIds[routeSeq % driverIds.length]
    routeSeq += 1

    await prisma.scheduledRoute.create({
      data: {
        organizationId,
        routeName: row.routeName,
        clientId,
        status: row.status,
        originAddress: row.originAddress,
        originLat: 0,
        originLng: 0,
        destAddress: row.destAddress,
        destLat: 0,
        destLng: 0,
        cargoType: row.cargoType,
        cargoCategories: row.cargoCategories,
        cargoWeight: row.cargoWeight,
        cargoVolume: row.cargoVolume,
        specialHandlingNotes: toOptional(row.specialHandlingNotes ?? ""),
        recurrencePattern: row.recurrencePattern,
        daysOfWeek: row.daysOfWeek,
        recurrenceStartDate: toDate(row.recurrenceStartDate)!,
        recurrenceEndDate: toDate(row.recurrenceEndDate ?? ""),
        departureTime: row.departureTime,
        estimatedDurationMinutes: row.estimatedDurationMinutes,
        defaultVehicleId,
        defaultDriverId,
        fallbackVehicleType: row.fallbackVehicleType,
        rateBasis: row.rateBasis,
        rate: row.rate,
        generationHorizonDays: row.generationHorizonDays ?? 30,
        createdByUserId: userId,
        createdAt: new Date(row.createdAt),
        exceptions: row.exceptions
          ? {
              create: row.exceptions.map((exc) => ({
                date: toDate(exc.date)!,
                type: exc.type,
                reason: toOptional(exc.reason),
                newDepartureTime: exc.newDepartureTime ? new Date(`${exc.date}T${exc.newDepartureTime}:00`) : undefined,
                substituteVehicleId: exc.substituteVehicleType ? pickVehicleId(exc.substituteVehicleType, undefined) : undefined,
              })),
            }
          : undefined,
      },
    })
  }

  let tripsCreated = 0
  let tripExceptionsCreated = 0
  const existingTripCount = await prisma.trip.count({ where: { organizationId } })
  if (existingTripCount === 0) {
    for (const row of tripRows) {
      const clientId = clientIdByName.get(row.clientName)
      const vehicleId = vehicleIdByRegNo.get(row.vehicleRegNo)
      const driverId = driverIdByName.get(row.driverName)
      if (!clientId || !vehicleId || !driverId) continue

      const plannedEta = todayAt(row.plannedHH, row.plannedMM)
      const currentEta = new Date(plannedEta.getTime() + row.deltaMin * 60000)
      const pickup = new Date(plannedEta.getTime() - 3 * 60 * 60000)

      const request = await prisma.transportRequest.create({
        data: {
          organizationId,
          status: "inprogress",
          priority: "standard",
          clientId,
          clientName: row.clientName,
          contactPerson: row.contactPerson,
          phone: row.phone,
          category: row.category,
          cargoDesc: row.cargoDesc,
          weight: row.weight,
          weightUnit: "tons",
          origin: row.origin,
          dest: row.dest,
          pickup,
          deliveryMode: "fixed",
          vehicleId,
          driverId,
          recurring: false,
          delayed: row.deltaMin > 10,
        },
      })

      const trip = await prisma.trip.create({
        data: {
          organizationId,
          sourceType: "request",
          sourceRequestId: request.id,
          vehicleId,
          driverId,
          milestone: row.milestone,
          plannedEta,
          currentEta,
          etaDeltaMin: row.deltaMin,
          lastUpdateMin: row.lastUpdateMin,
        },
      })
      tripsCreated += 1

      if (row.exception) {
        await prisma.tripException.create({
          data: {
            tripId: trip.id,
            type: row.exception.type,
            severity: row.exception.severity,
            description: row.exception.description,
            suggestion: row.exception.suggestion,
            raisedMin: row.exception.raisedMin,
            status: row.exception.resolvedMin !== undefined ? "resolved" : "open",
            resolvedMin: row.exception.resolvedMin,
          },
        })
        tripExceptionsCreated += 1
      }
    }
  }

  console.log(
    `Seed complete: ${driverRows.length} drivers, ${vehicleRows.length} vehicles, ${clientRows.length} clients, ${scheduledRouteRows.length} scheduled routes, ${tripsCreated} trips, ${tripExceptionsCreated} trip exceptions`
  )
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
