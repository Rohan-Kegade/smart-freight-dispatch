import type { DriverBlock, DriverBlockKind, LicenseClass, ScheduleDriver } from "@/types/driver-schedule"

function block(kind: DriverBlockKind, s: number, e: number, opts: Partial<DriverBlock> = {}): DriverBlock {
  return { kind, s, e, ...opts }
}

interface RawDriver {
  id: string
  name: string
  depot: string
  classes: LicenseClass[]
  inactive?: boolean
  blocks: DriverBlock[]
}

const raw: RawDriver[] = [
  {
    id: "DRV-1001",
    name: "Ramesh Kumar",
    depot: "Pune Depot",
    classes: ["HMV", "Oversized"],
    blocks: [
      block("completed", -9, -5, { reqId: "REQ-2095", client: "DMart", origin: "Pune", dest: "Nashik", vehicle: "MH-12-AB-1234", cargo: "Palletized FMCG" }),
      block("onduty", -3, 2, { reqId: "REQ-2101", client: "L&T Construction", origin: "Mumbai", dest: "Nashik", vehicle: "MH-12-AB-1234", cargo: "Precast beams" }),
      block("rest", 2, 3.5),
    ],
  },
  {
    id: "DRV-1002",
    name: "Suresh Patil",
    depot: "Pune Depot",
    classes: ["LMV"],
    blocks: [
      block("scheduled", 4, 6, { reqId: "REQ-2110", client: "Amazon Logistics", origin: "Pune", dest: "Pimpri", vehicle: "MH-04-ST-2233", cargo: "Parcels" }),
      block("scheduled", 20, 22, { reqId: "REQ-2118", client: "Amazon Logistics", origin: "Pune", dest: "Kharadi", vehicle: "MH-04-ST-2233", cargo: "Parcels" }),
    ],
  },
  {
    id: "DRV-1003",
    name: "Anil More",
    depot: "Pune Depot",
    classes: ["Refrigerated"],
    blocks: [
      block("scheduled", 10, 14, {
        reqId: "REQ-2120",
        client: "Licious",
        origin: "Pune",
        dest: "Thane",
        vehicle: "MH-14-YZ-8899",
        cargo: "Meat (chilled)",
        recurring: true,
      }),
    ],
  },
  {
    id: "DRV-1004",
    name: "Vijay Rao",
    depot: "Pune Depot",
    classes: ["HMV", "Hazmat"],
    blocks: [block("leave", -6, 18)],
  },
  {
    id: "DRV-1005",
    name: "Farhan Khan",
    depot: "Pune Depot",
    classes: ["HMV"],
    blocks: [
      block("onduty", -1, 3, {
        reqId: "REQ-2099",
        client: "Gateway Distriparks",
        origin: "Thane",
        dest: "Surat",
        vehicle: "MH-20-FH-6060",
        cargo: "Hazmat (Class 3)",
        delayed: true,
      }),
    ],
  },
  {
    id: "DRV-1006",
    name: "Ganesh Kale",
    depot: "Pune Depot",
    classes: ["LMV"],
    blocks: [block("scheduled", 6, 10, { reqId: "REQ-2130", client: "CONCOR", origin: "Pune", dest: "JNPT", vehicle: "MH-20-EF-9012", cargo: "Export 40ft" })],
  },
  {
    id: "DRV-1007",
    name: "Imran Shaikh",
    depot: "Mumbai Hub",
    classes: ["Refrigerated"],
    blocks: [
      block("completed", -10, -6, { reqId: "REQ-2080", client: "BigBasket", origin: "Nashik", dest: "Mumbai", vehicle: "MH-14-CD-5678", cargo: "Fresh produce (chilled)" }),
      block("scheduled", 8, 11, {
        reqId: "REQ-2140",
        client: "Amul",
        origin: "Mumbai",
        dest: "Pune",
        vehicle: "MH-14-CD-5678",
        cargo: "Dairy (chilled)",
        recurring: true,
      }),
    ],
  },
  {
    id: "DRV-1008",
    name: "Deepak Jadhav",
    depot: "Mumbai Hub",
    classes: ["Refrigerated", "HMV"],
    blocks: [
      block("onduty", -1, 3, { reqId: "REQ-2096", client: "Blue Star Pharma", origin: "Mumbai", dest: "Pune", vehicle: "MH-14-EG-5050", cargo: "Vaccines (cold chain)" }),
    ],
  },
  {
    id: "DRV-1009",
    name: "Prakash Nair",
    depot: "Mumbai Hub",
    classes: ["HMV", "Oversized"],
    blocks: [
      block("scheduled", 50, 54, { reqId: "REQ-2160", client: "Tata Steel", origin: "Pune", dest: "Nagpur", vehicle: "MH-12-WX-6677", cargo: "Heavy machinery" }),
    ],
  },
  {
    id: "DRV-1010",
    name: "Sanjay Bhosale",
    depot: "Mumbai Hub",
    classes: ["HMV"],
    blocks: [
      block("completed", -14, -9, { reqId: "REQ-2075", client: "Reliance Retail", origin: "Pune", dest: "Mumbai", vehicle: "MH-12-RT-8080", cargo: "Steel coils (ODC)" }),
      block("rest", -9, -7),
      block("scheduled", 16, 19, { reqId: "REQ-2170", client: "Adani Logistics", origin: "Nagpur", dest: "Pune", vehicle: "MH-12-RT-8080", cargo: "Structural steel" }),
    ],
  },
  {
    id: "DRV-1011",
    name: "Meera Joshi",
    depot: "Mumbai Hub",
    classes: ["LMV", "Refrigerated"],
    blocks: [],
  },
  {
    id: "DRV-1012",
    name: "Rahul Deshmukh",
    depot: "Nashik Yard",
    classes: ["HMV"],
    inactive: true,
    blocks: [],
  },
  {
    id: "DRV-1013",
    name: "Kiran Salvi",
    depot: "Nashik Yard",
    classes: ["HMV", "Hazmat"],
    blocks: [
      block("completed", -5, -2, { reqId: "REQ-2090", client: "Maersk", origin: "JNPT", dest: "Pune ICD", vehicle: "MH-20-AC-1010", cargo: "Standard dry 20ft" }),
      block("scheduled", 2, 5, { reqId: "REQ-2145", client: "APM Terminals", origin: "JNPT", dest: "Nagpur", vehicle: "MH-20-AC-1010", cargo: "Standard dry" }),
    ],
  },
  {
    id: "DRV-1014",
    name: "Nitin Pawar",
    depot: "Nashik Yard",
    classes: ["LMV"],
    blocks: [block("scheduled", 1, 2, { reqId: "REQ-2150", client: "Meesho", origin: "Pune", dest: "Hadapsar", vehicle: "MH-31-CE-3030", cargo: "Parcels" })],
  },
  {
    id: "DRV-1015",
    name: "Ashwini Kulkarni",
    depot: "Nashik Yard",
    classes: ["Refrigerated", "Hazmat"],
    blocks: [block("leave", 6, 30)],
  },
  {
    id: "DRV-1016",
    name: "Rohit Gaikwad",
    depot: "Thane Depot",
    classes: ["HMV"],
    blocks: [
      block("completed", -7, -5, { reqId: "REQ-2085", client: "Dunzo", origin: "Mumbai", dest: "Andheri", vehicle: "MH-02-JK-7788", cargo: "Documents" }),
      block("scheduled", 12, 15, { reqId: "REQ-2155", client: "Porter", origin: "Pune", dest: "Chinchwad", vehicle: "MH-02-JK-7788", cargo: "General cargo" }),
    ],
  },
  {
    id: "DRV-1017",
    name: "Snehal Bhagat",
    depot: "Thane Depot",
    classes: ["LMV"],
    blocks: [block("scheduled", 3, 5, { reqId: "REQ-2135", client: "Ekart", origin: "Pune", dest: "Satara", vehicle: "MH-31-UV-4455", cargo: "Parcels" })],
  },
  {
    id: "DRV-1018",
    name: "Yogesh Chavan",
    depot: "Thane Depot",
    classes: ["HMV", "Oversized"],
    blocks: [
      block("scheduled", 40, 44, { reqId: "REQ-2165", client: "UltraTech", origin: "Pune", dest: "Aurangabad", vehicle: "MH-12-DF-4040", cargo: "Bulk cement" }),
    ],
  },
  {
    id: "DRV-1019",
    name: "Pooja Shinde",
    depot: "Thane Depot",
    classes: ["Refrigerated"],
    blocks: [],
  },
  {
    id: "DRV-1020",
    name: "Amit Salunke",
    depot: "Thane Depot",
    classes: ["HMV"],
    blocks: [
      block("scheduled", 14, 17, { reqId: "REQ-2175", client: "VRL Logistics", origin: "Mumbai", dest: "Pune", vehicle: "MH-02-KL-9080", cargo: "Parcels" }),
    ],
  },
]

const AVATAR_COLORS = ["#5b6c8f", "#6d5c99", "#3f7f8a", "#8a6a45", "#5d7a4e", "#7a5266"]

function initialsOf(name: string): string {
  const parts = name.split(" ")
  return parts[0][0] + parts[parts.length - 1][0]
}

export const initialScheduleDrivers: ScheduleDriver[] = raw.map((d, i) => ({
  ...d,
  initials: initialsOf(d.name),
  color: AVATAR_COLORS[i % AVATAR_COLORS.length],
}))

export const driverDepotOptions = [
  { v: "all", l: "All Depots" },
  { v: "Pune Depot", l: "Pune Depot" },
  { v: "Mumbai Hub", l: "Mumbai Hub" },
  { v: "Nashik Yard", l: "Nashik Yard" },
  { v: "Thane Depot", l: "Thane Depot" },
]
