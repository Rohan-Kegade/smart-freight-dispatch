import type { BlockKind, ScheduleBlock, ScheduleVehicle } from "@/types/schedule"
import type { VehicleType } from "@/types/vehicle"

function block(
  s: number,
  e: number,
  kind: BlockKind,
  client: string,
  origin: string,
  dest: string,
  driver: string,
  cargo: string,
  recurring = false,
  delayed = false
): ScheduleBlock {
  return { s, e, kind, client, origin, dest, driver, cargo, recurring, delayed }
}

interface RawVehicle {
  plate: string
  type: VehicleType
  depot: string
  inactive?: boolean
  blocks: ScheduleBlock[]
}

const raw: RawVehicle[] = [
  {
    plate: "MH-12-AB-1234", type: "flatbed", depot: "Pune Depot", blocks: [
      block(5, 9, "completed", "Reliance Retail", "Pune", "Mumbai", "Ramesh Kumar", "Steel coils (ODC)"),
      block(13, 19, "transit", "L&T Construction", "Mumbai", "Nashik", "Ramesh Kumar", "Precast beams"),
      block(24, 29, "scheduled", "DMart", "Nashik", "Pune", "Ramesh Kumar", "Palletized FMCG", true),
    ],
  },
  {
    plate: "MH-43-LM-1122", type: "flatbed", depot: "Nashik Yard", blocks: [
      block(10, 20, "maint", "", "", "", "", "Clutch overhaul"),
    ],
  },
  {
    plate: "MH-12-WX-6677", type: "flatbed", depot: "Pune Depot", blocks: [
      block(17, 22, "scheduled", "Tata Steel", "Pune", "Nagpur", "Suresh Patil", "Heavy machinery"),
      block(30, 36, "scheduled", "Adani Logistics", "Nagpur", "Pune", "Suresh Patil", "Structural steel", true),
    ],
  },
  {
    plate: "MH-12-DF-4040", type: "flatbed", depot: "Pune Depot", blocks: [
      block(11, 17, "transit", "JSW Cement", "Mumbai", "Pune", "Vijay Rao", "Cement bags"),
      block(20, 26, "scheduled", "UltraTech", "Pune", "Aurangabad", "Vijay Rao", "Bulk cement", false, true),
    ],
  },
  {
    plate: "MH-14-CD-5678", type: "reefer", depot: "Mumbai Hub", blocks: [
      block(4, 10, "completed", "BigBasket", "Nashik", "Mumbai", "Imran Shaikh", "Fresh produce"),
      block(18, 24, "scheduled", "Amul", "Mumbai", "Pune", "Imran Shaikh", "Dairy (chilled)", true),
    ],
  },
  {
    plate: "MH-14-QR-9900", type: "reefer", depot: "Mumbai Hub", blocks: [
      block(12, 18, "transit", "Zepto", "Pune", "Mumbai", "Farhan Khan", "Frozen foods"),
    ],
  },
  {
    plate: "MH-14-YZ-8899", type: "reefer", depot: "Mumbai Hub", blocks: [
      block(16.5, 21, "scheduled", "Licious", "Pune", "Thane", "Anil More", "Meat (chilled)"),
    ],
  },
  {
    plate: "MH-14-EG-5050", type: "reefer", depot: "Mumbai Hub", blocks: [
      block(14, 20, "transit", "Blue Star Pharma", "Mumbai", "Pune", "Deepak Jadhav", "Vaccines (cold chain)", false, true),
      block(28, 33, "scheduled", "Cold Star", "Pune", "Nashik", "Deepak Jadhav", "Ice cream", true),
    ],
  },
  {
    plate: "MH-20-EF-9012", type: "container", depot: "Nagpur Hub", blocks: [
      block(2, 8, "completed", "Maersk", "JNPT", "Pune ICD", "Ganesh Kale", "Standard dry 20ft"),
      block(12, 20, "transit", "CONCOR", "Pune", "JNPT", "Ganesh Kale", "Export 40ft"),
      block(26, 34, "scheduled", "APM Terminals", "JNPT", "Nagpur", "Ganesh Kale", "Standard dry", true),
    ],
  },
  {
    plate: "MH-12-NP-5566", type: "container", depot: "Pune Depot", blocks: [
      block(17, 25, "scheduled", "DP World", "JNPT", "Nagpur", "Vijay Rao", "40ft high-cube"),
    ],
  },
  {
    plate: "MH-20-AC-1010", type: "container", depot: "Nagpur Hub", blocks: [
      block(6, 14, "maint", "", "", "", "", "Fitness renewal + service"),
      block(22, 28, "scheduled", "Allcargo", "Nagpur", "Mumbai", "Suresh Patil", "Standard dry"),
    ],
  },
  {
    plate: "MH-20-FH-6060", type: "container", depot: "Nagpur Hub", blocks: [
      block(16, 23, "transit", "Gateway Distriparks", "Thane", "Surat", "Farhan Khan", "Hazmat (Class 3)", false, true),
      block(30, 38, "scheduled", "Ultra Cargo", "Surat", "Thane", "Farhan Khan", "Standard dry", true),
    ],
  },
  {
    plate: "MH-04-GH-3344", type: "mini", depot: "Pune Depot", blocks: [
      block(15, 17, "transit", "Flipkart", "Pune", "Pune (local)", "Anil More", "Parcels"),
      block(19, 21, "scheduled", "Flipkart", "Pune", "Pimpri", "Anil More", "Last-mile parcels", true),
      block(23, 25, "scheduled", "Flipkart", "Pune", "Wakad", "Anil More", "Last-mile parcels", true),
    ],
  },
  {
    plate: "MH-04-ST-2233", type: "mini", depot: "Thane Depot", blocks: [
      block(8, 11, "completed", "Amazon", "Pune", "Pimpri", "Ramesh Kumar", "Parcels"),
      block(16.5, 18.5, "scheduled", "Amazon", "Pune", "Kharadi", "Ramesh Kumar", "Parcels"),
    ],
  },
  {
    plate: "MH-31-CE-3030", type: "mini", depot: "Pune Depot", blocks: [
      block(33, 36, "scheduled", "Meesho", "Pune", "Hadapsar", "Imran Shaikh", "Parcels"),
    ],
  },
  {
    plate: "MH-31-XX-7001", type: "mini", depot: "Aurangabad Yard", blocks: [
      block(13.5, 16, "transit", "Swiggy Instamart", "Pune", "Baner", "Deepak Jadhav", "Groceries"),
      block(18, 20, "scheduled", "Swiggy Instamart", "Pune", "Aundh", "Deepak Jadhav", "Groceries", true),
      block(22, 24, "scheduled", "Swiggy Instamart", "Pune", "Kothrud", "Deepak Jadhav", "Groceries", true),
    ],
  },
  {
    plate: "MH-02-JK-7788", type: "van", depot: "Mumbai Hub", blocks: [
      block(6, 9, "completed", "Dunzo", "Mumbai", "Andheri", "Ganesh Kale", "Documents"),
      block(14, 18, "transit", "Porter", "Pune", "Chinchwad", "Ganesh Kale", "General cargo"),
      block(21, 24, "scheduled", "Porter", "Pune", "Hinjewadi", "Ganesh Kale", "General cargo"),
    ],
  },
  {
    plate: "MH-31-UV-4455", type: "van", depot: "Aurangabad Yard", blocks: [
      block(17, 22, "scheduled", "Ekart", "Pune", "Satara", "Anil More", "Parcels"),
    ],
  },
  {
    plate: "MH-02-BD-2020", type: "van", depot: "Mumbai Hub", inactive: true, blocks: [],
  },
  {
    plate: "MH-02-KL-9080", type: "van", depot: "Mumbai Hub", blocks: [
      block(16, 20, "transit", "VRL Logistics", "Mumbai", "Pune", "Vijay Rao", "Parcels", false, true),
      block(25, 30, "scheduled", "VRL Logistics", "Pune", "Mumbai", "Vijay Rao", "Parcels", true),
    ],
  },
]

export const initialScheduleVehicles: ScheduleVehicle[] = raw

export const scheduleDepotOptions = [
  { v: "all", l: "All Depots" },
  { v: "Pune Depot", l: "Pune Depot" },
  { v: "Mumbai Hub", l: "Mumbai Hub" },
  { v: "Nashik Yard", l: "Nashik Yard" },
  { v: "Thane Depot", l: "Thane Depot" },
  { v: "Nagpur Hub", l: "Nagpur Hub" },
  { v: "Aurangabad Yard", l: "Aurangabad Yard" },
]
