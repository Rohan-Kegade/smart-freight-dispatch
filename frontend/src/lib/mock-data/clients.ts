import type { Client, ClientContact, ClientType, RateCardEntry } from "@/types/client"
import type { VehicleType } from "@/types/vehicle"

function contact(name: string, designation: string, phone: string, email: string): ClientContact {
  return { name, designation, phone, email }
}

let rateSeq = 0
function rate(vehicleType: VehicleType, zone: string, ratePerKm: string, flatRate: string, effectiveFrom: string): RateCardEntry {
  rateSeq += 1
  return { id: `RC-${rateSeq}`, vehicleType, zone, ratePerKm, flatRate, effectiveFrom }
}

interface RawClient {
  id: string
  companyName: string
  clientType: ClientType
  active?: boolean
  city: string
  primaryContact: ClientContact
  additionalContacts?: ClientContact[]
  gstin: string
  contract?: {
    contractStartDate: string
    contractEndDate: string
    rateCard: RateCardEntry[]
    creditTermsDays: number
    preferredVehicleTypes: VehicleType[]
  }
  notes: string
  createdAt: string
}

const raw: RawClient[] = [
  {
    id: "CLI-1001",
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
    id: "CLI-1002",
    companyName: "Tata Steel",
    clientType: "contracted",
    city: "Pune",
    primaryContact: contact("Vikram Malhotra", "Supply Chain Head", "+91 98230 67890", "vikram.malhotra@tatasteel.com"),
    gstin: "27AABCT5678N1Z2",
    contract: {
      contractStartDate: "2024-10-01",
      contractEndDate: "2026-09-30",
      rateCard: [
        rate("flatbed", "Pune–Nagpur", "", "37500", "2024-10-01"),
        rate("container", "JNPT–Pune ICD", "", "29500", "2024-10-01"),
      ],
      creditTermsDays: 45,
      preferredVehicleTypes: ["flatbed", "container"],
    },
    notes: "ODC/heavy steel coil loads. Requires escort permit lead time of 48 hrs for oversized moves.",
    createdAt: "2024-09-22T10:00:00.000Z",
  },
  {
    id: "CLI-1003",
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
    id: "CLI-1004",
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
    id: "CLI-1005",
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
    id: "CLI-1006",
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
    id: "CLI-1007",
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
    id: "CLI-1008",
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
    id: "CLI-1009",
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
    id: "CLI-1010",
    companyName: "Flipkart",
    clientType: "adhoc",
    city: "Pune",
    primaryContact: contact("Rahul Verma", "Regional Logistics", "+91 99001 88990", "rahul.verma@flipkart.com"),
    gstin: "27AABCF9630W1Z0",
    notes: "Books ad-hoc capacity during sale events. Volumes spike heavily around festive season.",
    createdAt: "2025-09-02T10:00:00.000Z",
  },
  {
    id: "CLI-1011",
    companyName: "Zepto",
    clientType: "adhoc",
    city: "Pune",
    primaryContact: contact("Ishita Kulkarni", "City Ops Lead", "+91 99112 99001", "ishita.kulkarni@zeptonow.com"),
    gstin: "27AABCZ8520X1Z8",
    notes: "Quick-commerce, frozen/chilled parcels. Books single trips same-day via app, no standing contract yet.",
    createdAt: "2025-11-19T10:00:00.000Z",
  },
  {
    id: "CLI-1012",
    companyName: "Swiggy Instamart",
    clientType: "adhoc",
    city: "Pune",
    primaryContact: contact("Manish Trivedi", "Dark Store Ops", "+91 99223 00112", "manish.trivedi@swiggy.in"),
    gstin: "27AABCS7419Y1Z6",
    notes: "Recurring but not yet contracted — evaluating a standing rate card for Q1.",
    createdAt: "2025-10-08T10:00:00.000Z",
  },
  {
    id: "CLI-1013",
    companyName: "Porter",
    clientType: "adhoc",
    city: "Mumbai",
    primaryContact: contact("Farhan Ansari", "Partner Onboarding", "+91 99334 11223", "farhan.ansari@porter.in"),
    gstin: "27AABCP2583Z1Z1",
    notes: "Aggregator platform — books overflow capacity. Settles per-trip, no fixed rate card.",
    createdAt: "2025-06-30T10:00:00.000Z",
  },
  {
    id: "CLI-1014",
    companyName: "Gateway Distriparks",
    clientType: "adhoc",
    city: "Thane",
    primaryContact: contact("Sameer Joshi", "Yard Manager", "+91 99445 22334", "sameer.joshi@gatewaydp.com"),
    gstin: "27AABCG1974A1Z3",
    notes: "Hazmat container moves — Class 3 certification required on assigned vehicle & driver.",
    createdAt: "2025-08-25T10:00:00.000Z",
  },
  {
    id: "CLI-1015",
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

const stateForCity: Record<string, string> = {
  Mumbai: "Maharashtra",
  Pune: "Maharashtra",
  Nagpur: "Maharashtra",
  Nashik: "Maharashtra",
  Thane: "Maharashtra",
  Bengaluru: "Karnataka",
}

export const initialClients: Client[] = raw.map((r) => ({
  id: r.id,
  companyName: r.companyName,
  clientType: r.clientType,
  status: r.active === false ? "inactive" : "active",
  primaryContact: r.primaryContact,
  additionalContacts: r.additionalContacts ?? [],
  billingAddress: `${r.companyName} — Regional Office, ${r.city}, ${stateForCity[r.city] ?? "Maharashtra"}`,
  gstin: r.gstin,
  contract: r.contract
    ? {
        contractStartDate: r.contract.contractStartDate,
        contractEndDate: r.contract.contractEndDate,
        rateCard: r.contract.rateCard,
        creditTermsDays: r.contract.creditTermsDays,
        preferredVehicleTypes: r.contract.preferredVehicleTypes,
      }
    : null,
  notes: r.notes,
  createdAt: r.createdAt,
  updatedAt: r.createdAt,
}))

export const clientCityOptions = ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane", "Bengaluru"]
