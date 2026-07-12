import type { Driver, DriverStatus, EmploymentType, LicenseClass, ShiftPreference } from "@/types/driver"
import { dutyDayLimit } from "@/lib/driver-utils"

const depots = ["Pune Depot", "Mumbai Hub", "Nashik Yard", "Thane Depot", "Nagpur Hub", "Aurangabad Yard"]
const routes = ["Pune → Mumbai", "Mumbai → Nashik", "Thane → Surat", "Pune → Nagpur", "Mumbai → Pune", "Nashik → Aurangabad"]
const vehicles = [
  "MH-12-AB-1234", "MH-14-QR-9900", "MH-20-EF-9012", "MH-12-DF-4040", "MH-12-NP-5566",
  "MH-14-EG-5050", "MH-14-YZ-8899", "MH-20-FH-6060", "MH-04-GH-3344", "MH-02-JK-7788",
]

function pad(n: number) {
  return String(n).padStart(2, "0")
}

// [name, status, classes, licExp, hazExp, refExp, ovsExp, defExp, dutyToday, dutyWeek, depotIdx, veh, route, rating, empType]
type RawRow = [
  string, DriverStatus, LicenseClass[], string, string, string, string, string,
  number, number, number, string, string, number, EmploymentType,
]

const rawRows: RawRow[] = [
  ["Ramesh Kumar", "onduty", ["HMV"], "2027-01-15", "2026-07-14", "", "", "2027-03-01", 9.75, 52, 0, "MH-12-AB-1234", "Pune → Mumbai", 4.7, "Full-time"],
  ["Suresh Patil", "idle", ["HMV"], "2028-05-10", "", "", "", "", 3, 28, 1, "", "", 4.5, "Full-time"],
  ["Imran Shaikh", "onduty", ["HMV"], "2027-09-22", "", "2027-01-10", "", "", 6, 40, 1, "MH-14-QR-9900", "Mumbai → Nashik", 4.8, "Full-time"],
  ["Vijay Rao", "onleave", ["LMV", "HMV"], "2026-07-30", "", "", "", "", 0, 12, 0, "", "", 4.2, "Contract"],
  ["Anil More", "idle", ["LMV"], "2028-02-18", "", "", "", "", 2, 22, 3, "", "", 4.3, "Full-time"],
  ["Farhan Khan", "onduty", ["HMV"], "2027-06-11", "2027-02-01", "", "2026-12-20", "", 8.5, 55, 4, "MH-20-EF-9012", "Pune → Nagpur", 4.6, "Full-time"],
  ["Deepak Jadhav", "onduty", ["HMV"], "2027-11-05", "", "", "", "", 9.9, 48, 0, "MH-12-DF-4040", "Mumbai → Pune", 4.4, "Full-time"],
  ["Ganesh Kale", "idle", ["HMV"], "2026-08-02", "", "2026-07-20", "", "", 4, 30, 1, "", "", 4.9, "Full-time"],
  ["Sanjay Deshmukh", "inactive", ["HMV"], "2026-06-28", "", "", "", "", 0, 0, 2, "", "", 3.8, "Contract"],
  ["Prakash Jadeja", "onduty", ["HMV"], "2028-01-20", "2027-05-14", "", "", "", 5.5, 35, 4, "MH-12-NP-5566", "Thane → Surat", 4.7, "Full-time"],
  ["Rohan Mhatre", "idle", ["LMV", "HMV"], "2027-07-22", "", "2027-04-19", "", "", 1, 18, 1, "", "", 4.5, "Full-time"],
  ["Kiran Salunke", "onleave", ["HMV"], "2027-05-17", "", "", "", "", 0, 8, 4, "", "", 4.1, "Contract"],
  ["Ajay Pawar", "idle", ["HMV"], "2028-09-01", "", "", "2027-01-08", "", 3.5, 26, 3, "", "", 4.4, "Full-time"],
  ["Nitin Bhosale", "onduty", ["HMV"], "2026-07-11", "", "", "", "", 7, 44, 0, "MH-14-EG-5050", "Nashik → Aurangabad", 4.2, "Full-time"],
  ["Mahesh Gaikwad", "idle", ["LMV"], "2028-07-19", "", "", "", "", 2, 20, 0, "", "", 4.0, "Contract"],
  ["Santosh Wagh", "onduty", ["HMV"], "2027-06-30", "2027-03-27", "2027-01-20", "", "", 9.5, 58, 1, "MH-14-YZ-8899", "Pune → Mumbai", 4.8, "Full-time"],
  ["Vinod Chavan", "idle", ["HMV"], "2027-08-14", "", "", "", "", 0, 15, 4, "", "", 4.3, "Full-time"],
  ["Amit Shinde", "onduty", ["HMV"], "2026-10-05", "", "", "2026-08-08", "", 6.5, 38, 0, "MH-20-FH-6060", "Pune → Nagpur", 4.6, "Full-time"],
]

function buildDrivers(): Driver[] {
  return rawRows.map((row, i) => {
    const [name, status, classes, licenseExpiry, hazmatExpiry, refrigeratedExpiry, oversizedExpiry, defensiveExpiry, dutyToday, dutyWeek, depotIdx, assignVehicle, assignRoute, rating, employmentType] = row

    const parts = name.split(" ")
    const empId = "DRV-" + pad(1001 + i)
    const phone = "+91 " + (90000 + ((i * 137) % 9999)) + " " + pad((i * 71) % 100) + pad((i * 53) % 100) + pad((i * 29) % 10)

    const weekHrs: number[] = []
    let remaining = dutyWeek - dutyToday
    for (let d = 0; d < 6; d++) {
      let v = status === "onleave" && d > 3 ? 0 : Math.max(0, Math.min(dutyDayLimit(), remaining / (6 - d) + (((i + d) % 3) - 1) * 0.8))
      v = Math.round(v * 2) / 2
      remaining -= v
      weekHrs.push(Math.max(0, v))
    }
    weekHrs.push(dutyToday)

    const trips = []
    const tripCount = status === "inactive" ? 0 : 5
    for (let k = 0; k < tripCount; k++) {
      const dd = 3 + ((i * 5 + k * 4) % 26)
      const onTime = (i + k) % 4 !== 0
      trips.push({
        date: `2026-06-${pad(dd)}`,
        route: routes[(i + k) % routes.length],
        vehicle: vehicles[(i + k) % vehicles.length],
        distance: `${120 + ((i * 37 + k * 51) % 560)} km`,
        onTime,
        rating: (4 + ((i * 3 + k) % 10) / 10).toFixed(1),
      })
    }
    const onTimeCount = trips.filter((t) => t.onTime).length
    const stats = {
      trips: status === "inactive" ? 0 : 14 + (i % 12),
      distance: status === "inactive" ? 0 : 2100 + ((i * 173) % 3400),
      onTime: tripCount ? Math.round((onTimeCount / tripCount) * 100) : 0,
      incidents: i % 6 === 0 && status !== "idle" ? i % 3 : 0,
    }

    const leave = []
    if (status === "onleave") {
      leave.push({ range: "04 Jul – 09 Jul 2026", reason: "Personal leave (approved)", current: true })
    }
    leave.push({
      range: `${18 + (i % 8)} Jul – ${20 + (i % 8)} Jul 2026`,
      reason: `${i % 2 === 0 ? "Annual leave" : "Festival leave"} (approved)`,
      current: false,
    })

    return {
      id: `D${i + 1}`,
      name,
      initials: (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase(),
      empId,
      phone,
      status,
      employmentType,
      depot: depots[depotIdx],
      emergency: `Contact ${parts[0]} · +91 98${pad(i % 100)} ${pad((i * 7) % 100)}000`,
      address: `${12 + i}, Sector ${1 + (i % 9)}, ${depots[depotIdx].split(" ")[0]}`,
      doj: `${2018 + (i % 7)}-${pad(1 + (i % 12))}-${pad(1 + ((i * 3) % 27))}`,
      classes: [...classes],
      licenseNo: `MH${pad(2 + (i % 20))} ${20180000000 + i * 33711}`,
      authority: "Maharashtra RTO",
      licenseExpiry,
      hazmatExpiry,
      refrigeratedExpiry,
      oversizedExpiry,
      defensiveExpiry,
      dutyToday,
      dutyWeek,
      weekHrs,
      shiftPref: (["Day", "Night", "Rotating", "Flexible"] as ShiftPreference[])[i % 4],
      assignVehicle,
      assignRoute,
      rating,
      leave,
      trips,
      stats,
      portalAccount: null,
    }
  })
}

export const classOptionsAll: LicenseClass[] = ["LMV", "HMV"]

export const employmentOptions: { v: EmploymentType; l: string }[] = [
  { v: "Full-time", l: "Full-time" },
  { v: "Contract", l: "Contract" },
  { v: "Part-time", l: "Part-time" },
]

export const depotOptions = depots.map((d) => ({ v: d, l: d }))

export const authorityOptions = [
  { v: "Maharashtra RTO", l: "Maharashtra RTO" },
  { v: "Gujarat RTO", l: "Gujarat RTO" },
  { v: "Karnataka RTO", l: "Karnataka RTO" },
  { v: "Delhi RTO", l: "Delhi RTO" },
]

export const statusOptions: { v: DriverStatus; l: string }[] = [
  { v: "idle", l: "Idle" },
  { v: "onduty", l: "On-Duty" },
  { v: "onleave", l: "On-Leave" },
  { v: "inactive", l: "Inactive" },
]

export const shiftOptions: { v: ShiftPreference; l: string }[] = [
  { v: "Day", l: "Day (06:00–18:00)" },
  { v: "Night", l: "Night (18:00–06:00)" },
  { v: "Rotating", l: "Rotating" },
  { v: "Flexible", l: "Flexible" },
]

export interface CertDef {
  key: "hazmatExpiry" | "refrigeratedExpiry" | "oversizedExpiry" | "defensiveExpiry"
  label: string
  desc: string
}

export const certDefs: CertDef[] = [
  { key: "hazmatExpiry", label: "Hazmat Handling", desc: "Dangerous goods endorsement" },
  { key: "refrigeratedExpiry", label: "Refrigerated Cargo Training", desc: "Cold-chain certified" },
  { key: "oversizedExpiry", label: "Oversized Load Endorsement", desc: "ODC / over-dimensional" },
  { key: "defensiveExpiry", label: "Defensive Driving", desc: "Safety certification" },
]

export const initialDrivers = buildDrivers()
