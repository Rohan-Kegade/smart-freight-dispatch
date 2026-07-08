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
      return { bg: "var(--status-red-bg)", color: "var(--status-red-fg)" }
    case "Perishable / Refrigerated":
      return { bg: "var(--status-cyan-bg)", color: "var(--status-cyan-fg)" }
    case "Oversized / ODC":
      return { bg: "var(--status-violet-bg)", color: "var(--status-violet-fg)" }
    case "Fragile":
      return { bg: "var(--status-amber-bg)", color: "var(--status-amber-fg)" }
    case "Livestock":
      return { bg: "var(--status-green-bg)", color: "var(--status-green-fg)" }
    case "Liquid":
      return { bg: "var(--status-blue-bg)", color: "var(--status-blue-fg)" }
    default:
      return { bg: "var(--status-grey-bg)", color: "var(--text-body)" }
  }
}

export interface PriorityMeta {
  label: string
  color: string
  bg: string
  dot: string
}

export const priorityMeta: Record<Priority, PriorityMeta> = {
  standard: { label: "Standard", color: "var(--status-grey-fg)", bg: "var(--status-grey-bg)", dot: "var(--status-grey-dot)" },
  urgent: { label: "Urgent", color: "var(--status-amber-fg)", bg: "var(--status-amber-bg)", dot: "var(--status-amber-dot)" },
  critical: { label: "Critical", color: "var(--status-red-fg)", bg: "var(--status-red-bg)", dot: "var(--status-red-dot)" },
}

export function fieldStateClass(state: FieldState): string {
  if (state === "ai") return "border-[var(--status-violet-fg)] bg-[var(--status-violet-bg)]"
  if (state === "verify") return "border-[var(--status-amber-dot)] bg-[var(--status-amber-bg)]"
  return "border-[var(--border-default)] bg-[var(--surface-card)]"
}
