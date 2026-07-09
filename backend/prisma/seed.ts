import { PrismaClient, type Ownership, type PermitType, type ShiftPreference, type VehicleStatus, type VehicleType, type DriverStatus } from "@prisma/client"

const prisma = new PrismaClient()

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

async function main() {
  let organization = await prisma.organization.findFirst({ where: { companyName: "Fleetline Demo" } })
  if (!organization) {
    organization = await prisma.organization.create({
      data: {
        companyName: "Fleetline Demo",
        industry: "Logistics",
        size: "SIZE_11_50",
        country: "India",
        subscriptionStatus: "active",
        plan: "Growth",
      },
    })
  }
  const organizationId = organization.id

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

  for (const row of vehicleRows) {
    const [
      regNo, type, status, make, model, year, ownership, maxWeight, maxVolume, length, width, height, cargo,
      tailLift, gps, tempRange, depotIdx, driverName, rcExpiry, insPolicy, insExpiry, fitnessExpiry,
      permitType, permitExpiry, pucExpiry, lastServiceDate, lastOdo, nextServiceDate, nextKm,
    ] = row

    await prisma.vehicle.upsert({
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
  }

  console.log(`Seed complete: ${driverRows.length} drivers, ${vehicleRows.length} vehicles`)
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
