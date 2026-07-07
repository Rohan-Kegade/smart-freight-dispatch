import type { FieldState, Priority, RequestForm } from "@/types/transport-request"

export function blankRequestForm(): RequestForm {
  return {
    clientName: "",
    contactPerson: "",
    phone: "",
    cargoDesc: "",
    categories: [],
    weight: "",
    weightUnit: "tons",
    volume: "",
    volumeUnit: "cbm",
    specialNotes: "",
    pickup: "",
    drop: "",
    pickupDT: "",
    deliveryDT: "",
    deliveryMode: "fixed",
    deliveryWindow: "",
    priority: "standard",
    prefVehicle: "",
    prefDriver: "",
    budget: "",
    recurring: false,
    frequency: "weekly",
  }
}

export interface MockParseResult {
  form: RequestForm
  ai: Partial<Record<keyof RequestForm, boolean>>
  verify: Partial<Record<keyof RequestForm, boolean>>
}

export function mockParse(): MockParseResult {
  return {
    form: {
      ...blankRequestForm(),
      clientName: "Reliance Retail",
      contactPerson: "Anil Deshmukh",
      phone: "+91 98200 12345",
      cargoDesc: "20 pallets of packaged FMCG goods, shrink-wrapped",
      categories: ["Standard Dry", "Fragile"],
      weight: "8",
      weightUnit: "tons",
      pickup: "Bhiwandi Warehouse, Thane",
      drop: "Pune Distribution Center, Wagholi",
      pickupDT: "2026-07-08T09:00",
      deliveryMode: "fixed",
      priority: "urgent",
    },
    ai: {
      clientName: true,
      contactPerson: true,
      phone: true,
      cargoDesc: true,
      categories: true,
      weight: true,
      pickup: true,
      drop: true,
      pickupDT: true,
      priority: true,
    },
    verify: { volume: true, deliveryDT: true },
  }
}

export const mockTranscript =
  "Hi, this is Anil from Reliance Retail. We need to move about 20 pallets of packaged FMCG goods — shrink-wrapped, some fragile — roughly 8 tons, from our Bhiwandi warehouse in Thane to the Pune distribution center at Wagholi. Pickup tomorrow morning around 9. It's a bit urgent. My number is 98200 12345."

export interface ClientRecord {
  name: string
  sub: string
}

export const clientDirectory: ClientRecord[] = [
  { name: "Reliance Retail", sub: "Mumbai · 42 requests" },
  { name: "Tata Steel", sub: "Pune · 18 requests" },
  { name: "JSW Cement", sub: "Nagpur · 11 requests" },
  { name: "BigBasket", sub: "Mumbai · 27 requests" },
  { name: "Amazon Logistics", sub: "Pune · 63 requests" },
  { name: "DMart", sub: "Nashik · 9 requests" },
]

export function clientInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
}

export const cargoCategoryList = ["Perishable / Refrigerated", "Fragile", "Hazmat", "Liquid", "Oversized / ODC", "Standard Dry", "Livestock"]

export interface CargoCategoryColor {
  bg: string
  color: string
}

export function cargoCategoryColor(tag: string): CargoCategoryColor {
  switch (tag) {
    case "Hazmat":
      return { bg: "#fbe9e9", color: "#c0261c" }
    case "Perishable / Refrigerated":
      return { bg: "#e6f6fb", color: "#0e7490" }
    case "Oversized / ODC":
      return { bg: "#f0eafc", color: "#6d28d9" }
    case "Fragile":
      return { bg: "#fdf4e3", color: "#b45309" }
    case "Livestock":
      return { bg: "#eaf6ec", color: "#15803d" }
    case "Liquid":
      return { bg: "#e8eefc", color: "#1d4ed8" }
    default:
      return { bg: "#eef1f4", color: "#344054" }
  }
}

export interface PriorityMeta {
  label: string
  color: string
  bg: string
  dot: string
}

export const priorityMeta: Record<Priority, PriorityMeta> = {
  standard: { label: "Standard", color: "#475467", bg: "#eef1f4", dot: "#94a3b8" },
  urgent: { label: "Urgent", color: "#b45309", bg: "#fbf1e0", dot: "#d97706" },
  critical: { label: "Critical", color: "#c0261c", bg: "#fbe9e9", dot: "#dc2626" },
}

export function fieldStateClass(state: FieldState): string {
  if (state === "ai") return "border-[#c9ccf2] bg-[#f6f7ff]"
  if (state === "verify") return "border-[#eecb96] bg-[#fffaf1]"
  return "border-[#d5dae1] bg-white"
}
