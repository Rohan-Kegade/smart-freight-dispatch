import type {
  Ownership,
  PermitType,
  UtilStats,
  Vehicle,
  VehicleStatus,
  VehicleType,
} from "@/types/vehicle"

const drivers = [
  "Ramesh Kumar",
  "Suresh Patil",
  "Imran Shaikh",
  "Vijay Rao",
  "Anil More",
  "Farhan Khan",
  "Deepak Jadhav",
  "Ganesh Kale",
]
const depots = ["Pune Depot", "Mumbai Hub", "Nashik Yard", "Thane Depot", "Nagpur Hub", "Aurangabad Yard"]
const services = [
  "Oil & filter change",
  "Brake inspection",
  "Tyre replacement",
  "Engine service",
  "Reefer unit service",
  "Clutch overhaul",
  "General checkup",
]
const routes = ["Pune → Mumbai", "Mumbai → Nashik", "Thane → Surat", "Pune → Nagpur", "Mumbai → Pune", "Nashik → Aurangabad"]

function pad(n: number) {
  return String(n).padStart(2, "0")
}

// [regNo, type, status, make, model, year, ownership, maxWeight, maxVolume, l, w, h, cargo,
//  tailLift, gps, tempRange, depotIdx, driverIdx, rcExpiry, insPolicy, insExpiry, fitnessExpiry,
//  permitType, permitExpiry, pucExpiry, lastServiceDate, lastOdo, nextServiceDate, nextKm, util]
type RawRow = [
  string, VehicleType, VehicleStatus, string, string, number, Ownership,
  number, number, number, number, number, string[], boolean, boolean, string,
  number, number, string, string, string, string, PermitType, string, string,
  string, number, string, number, UtilStats,
]

const rawRows: RawRow[] = [
  ["MH-12-AB-1234", "flatbed", "ontrip", "Tata", "LPT 3118", 2021, "Owned", 18, 42, 6.1, 2.4, 0, ["Oversized/ODC", "Fragile"], true, true, "", 0, 0, "2027-03-14", "IN-9921", "2026-07-11", "2026-08-02", "National", "2026-12-20", "2026-09-10", "2026-05-18", 148200, "2026-08-18", 165000, { trips: 22, km: 8420, idleDays: 3 }],
  ["MH-14-CD-5678", "reefer", "maintenance", "Ashok Leyland", "Ecomet 1615", 2020, "Owned", 9, 28, 4.6, 2.1, 2.0, ["Perishable"], true, true, "−18°C to +4°C", 1, -1, "2026-11-02", "IN-8830", "2026-07-06", "2026-07-19", "National", "2027-01-15", "2026-08-01", "2026-06-28", 96400, "2026-07-28", 108000, { trips: 15, km: 5120, idleDays: 8 }],
  ["MH-20-EF-9012", "container", "ontrip", "BharatBenz", "4023 T", 2022, "Leased", 26, 76, 12.2, 2.4, 2.6, ["Standard Dry", "Hazmat"], false, true, "", 4, 1, "2028-01-20", "IN-7745", "2026-09-30", "2026-07-18", "National", "2026-10-05", "2027-02-11", "2026-04-22", 210500, "2026-09-22", 235000, { trips: 19, km: 11200, idleDays: 2 }],
  ["MH-04-GH-3344", "mini", "idle", "Tata", "Ace Gold", 2023, "Owned", 1, 5, 2.2, 1.5, 1.4, ["Standard Dry"], false, true, "", 0, -1, "2028-06-11", "IN-6610", "2026-10-14", "2027-01-09", "State", "2027-03-22", "2026-11-30", "2026-06-02", 41200, "2026-09-02", 55000, { trips: 28, km: 3900, idleDays: 5 }],
  ["MH-02-JK-7788", "van", "ontrip", "Maruti", "Super Carry", 2022, "Owned", 0.8, 4, 2.0, 1.4, 1.3, ["Standard Dry", "Fragile"], false, true, "", 1, 2, "2027-09-05", "IN-5521", "2026-12-01", "2026-11-14", "State", "2027-05-18", "2026-10-19", "2026-05-11", 62300, "2026-08-11", 75000, { trips: 34, km: 4600, idleDays: 1 }],
  ["MH-43-LM-1122", "flatbed", "maintenance", "Eicher", "Pro 3015", 2019, "Contracted", 15, 38, 5.8, 2.3, 0, ["Oversized/ODC"], true, false, "", 2, -1, "2026-08-19", "IN-4432", "2026-08-25", "2026-07-09", "National", "2026-11-02", "2026-07-15", "2026-06-19", 178900, "2026-07-19", 190000, { trips: 11, km: 6100, idleDays: 12 }],
  ["MH-12-NP-5566", "container", "ontrip", "Volvo", "FM 420", 2023, "Leased", 28, 82, 12.2, 2.5, 2.7, ["Standard Dry", "Oversized/ODC"], false, true, "", 0, 3, "2028-04-30", "IN-3390", "2027-02-28", "2027-03-12", "National", "2027-06-01", "2026-12-14", "2026-05-30", 134000, "2026-11-30", 160000, { trips: 20, km: 12400, idleDays: 0 }],
  ["MH-14-QR-9900", "reefer", "ontrip", "Tata", "Ultra 1918", 2021, "Owned", 11, 32, 5.2, 2.2, 2.1, ["Perishable", "Fragile"], true, true, "0°C to +8°C", 1, 4, "2027-07-22", "IN-2281", "2026-10-08", "2026-12-30", "National", "2027-04-19", "2026-10-25", "2026-06-14", 88700, "2026-09-14", 102000, { trips: 17, km: 5900, idleDays: 4 }],
  ["MH-04-ST-2233", "mini", "idle", "Mahindra", "Jeeto", 2023, "Owned", 0.7, 3.5, 1.9, 1.3, 1.3, ["Standard Dry"], false, true, "", 3, -1, "2028-09-01", "IN-1170", "2026-11-20", "2027-02-15", "State", "2027-01-08", "2026-12-05", "2026-06-25", 28400, "2026-10-25", 42000, { trips: 25, km: 3100, idleDays: 6 }],
  ["MH-31-UV-4455", "van", "idle", "Force", "Traveller Delivery", 2020, "Contracted", 1.2, 6, 2.6, 1.6, 1.6, ["Standard Dry"], false, false, "", 4, -1, "2027-05-17", "IN-0061", "2026-07-25", "2026-09-11", "State", "2027-02-28", "2026-09-19", "2026-04-30", 74100, "2026-08-30", 90000, { trips: 21, km: 4200, idleDays: 7 }],
  ["MH-12-WX-6677", "flatbed", "idle", "Tata", "Signa 2823", 2022, "Owned", 20, 46, 6.4, 2.5, 0, ["Oversized/ODC", "Fragile", "Hazmat"], true, true, "", 0, -1, "2028-02-10", "IN-9952", "2027-01-15", "2027-04-02", "National", "2027-07-20", "2026-11-11", "2026-05-25", 118500, "2026-11-25", 140000, { trips: 18, km: 7300, idleDays: 3 }],
  ["MH-14-YZ-8899", "reefer", "idle", "Ashok Leyland", "Boss 1315", 2021, "Leased", 8, 24, 4.4, 2.0, 1.9, ["Perishable"], true, true, "−22°C to 0°C", 1, -1, "2027-11-28", "IN-8843", "2027-03-05", "2027-01-20", "National", "2027-05-30", "2026-12-20", "2026-06-10", 71200, "2026-12-10", 88000, { trips: 14, km: 4800, idleDays: 9 }],
  ["MH-20-AC-1010", "container", "idle", "BharatBenz", "2823 R", 2020, "Owned", 24, 72, 9.6, 2.4, 2.6, ["Standard Dry"], false, true, "", 4, -1, "2027-08-14", "IN-7756", "2026-12-18", "2026-10-27", "National", "2027-03-11", "2026-10-08", "2026-04-18", 196700, "2026-10-18", 220000, { trips: 16, km: 9100, idleDays: 5 }],
  ["MH-02-BD-2020", "van", "inactive", "Maruti", "Eeco Cargo", 2018, "Owned", 0.6, 3, 1.7, 1.2, 1.2, ["Standard Dry"], false, false, "", 1, -1, "2026-07-30", "IN-6667", "2026-06-28", "2026-07-04", "State", "2026-09-15", "2026-06-30", "2025-12-11", 98200, "2026-06-11", 105000, { trips: 4, km: 900, idleDays: 22 }],
  ["MH-31-CE-3030", "mini", "idle", "Tata", "Intra V30", 2023, "Owned", 1.3, 5.5, 2.4, 1.5, 1.5, ["Standard Dry", "Fragile"], false, true, "", 0, -1, "2028-07-19", "IN-5578", "2026-11-09", "2027-03-30", "State", "2027-06-14", "2026-12-28", "2026-06-20", 33600, "2026-12-20", 48000, { trips: 26, km: 3400, idleDays: 4 }],
  ["MH-12-DF-4040", "flatbed", "ontrip", "Eicher", "Pro 6028", 2022, "Leased", 22, 50, 7.2, 2.5, 0, ["Oversized/ODC"], true, true, "", 0, 5, "2028-03-25", "IN-4489", "2027-04-11", "2027-05-19", "National", "2027-08-02", "2026-11-18", "2026-05-19", 102300, "2026-11-19", 128000, { trips: 19, km: 8800, idleDays: 2 }],
  ["MH-14-EG-5050", "reefer", "ontrip", "Tata", "Ultra T.16", 2021, "Owned", 10, 30, 5.0, 2.1, 2.0, ["Perishable", "Fragile"], true, true, "−18°C to +2°C", 1, 6, "2027-06-30", "IN-3391", "2026-10-22", "2027-02-08", "National", "2027-03-27", "2026-10-30", "2026-06-16", 84500, "2026-09-16", 99000, { trips: 18, km: 6200, idleDays: 3 }],
  ["MH-20-FH-6060", "container", "idle", "Volvo", "FMX 460", 2023, "Leased", 30, 88, 13.6, 2.5, 2.8, ["Standard Dry", "Hazmat", "Oversized/ODC"], false, true, "", 4, -1, "2028-08-08", "IN-2202", "2027-05-14", "2027-06-22", "National", "2027-09-10", "2027-01-14", "2026-05-28", 88700, "2027-01-28", 130000, { trips: 12, km: 10200, idleDays: 6 }],
]

function buildVehicles(): Vehicle[] {
  return rawRows.map((row, i) => {
    const [
      regNo, type, status, make, model, year, ownership, maxWeight, maxVolume, l, w, h, cargo,
      tailLift, gps, tempRange, depotIdx, driverIdx, rcExpiry, insPolicy, insExpiry, fitnessExpiry,
      permitType, permitExpiry, pucExpiry, lastServiceDate, lastOdo, nextServiceDate, nextKm, util,
    ] = row

    const maintHistory = Array.from({ length: 3 }, (_, k) => {
      const mo = 6 - k * 2
      const y = mo > 0 ? 2026 : 2025
      const m2 = mo > 0 ? mo : 12 + mo
      return {
        date: `${y}-${pad(m2)}-${pad(6 + ((i * 3 + k) % 20))}`,
        type: services[(i + k) % services.length],
        cost: `₹${4 + ((i * 7 + k * 3) % 46)},${pad((i * 13 + k * 7) % 100)}0`,
        notes: k === 0 ? "Routine · workshop" : k === 1 ? "Parts replaced" : "Inspection passed",
      }
    })

    const trips = Array.from({ length: 4 }, (_, k) => {
      const dd = 5 + ((i * 4 + k) % 25)
      return {
        date: `2026-06-${pad(dd)}`,
        route: routes[(i + k) % routes.length],
        driver: drivers[(i + k) % drivers.length],
        distance: `${140 + ((i * 31 + k * 47) % 620)} km`,
        status: ((i + k) % 5 === 0 ? "Delayed" : "Completed") as "Delayed" | "Completed",
      }
    })

    return {
      id: `V${i + 1}`,
      regNo, type, status, make, model, year, ownership, maxWeight, maxVolume, l: String(l), w: String(w), h: String(h),
      cargo, tailLift, gps, tempRange,
      location: depots[depotIdx],
      driver: driverIdx >= 0 ? drivers[driverIdx] : null,
      rcExpiry, insPolicy, insExpiry, fitnessExpiry, permitType, permitExpiry, pucExpiry,
      lastServiceDate, lastOdo, nextServiceDate, nextKm,
      maintHistory, trips, util,
    }
  })
}

export const typeOptions: { v: VehicleType; l: string }[] = [
  { v: "mini", l: "Mini Truck" },
  { v: "flatbed", l: "Flatbed" },
  { v: "reefer", l: "Refrigerated" },
  { v: "container", l: "Container Trailer" },
  { v: "van", l: "Van" },
]

export const ownershipOptions: { v: Ownership; l: string }[] = [
  { v: "Owned", l: "Owned" },
  { v: "Leased", l: "Leased" },
  { v: "Contracted", l: "Contracted" },
]

export const depotOptions = depots.map((d) => ({ v: d, l: d }))

export const permitOptions: { v: PermitType; l: string }[] = [
  { v: "National", l: "National Permit" },
  { v: "State", l: "State Permit" },
  { v: "Route", l: "Specific Route" },
]

export const cargoOptionsAll = ["Perishable", "Fragile", "Hazmat", "Liquid/Tanker", "Oversized/ODC", "Standard Dry", "Livestock"]

export const initialVehicles = buildVehicles()
