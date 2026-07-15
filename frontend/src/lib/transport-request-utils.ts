import type { FieldState, Priority, RequestForm, RequestFormErrors } from "@/types/transport-request"
import type { TagColor } from "@/types/common"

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
    pickupLat: null,
    pickupLng: null,
    drop: "",
    dropLat: null,
    dropLng: null,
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

export function clientInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
}

export const cargoCategoryList = ["Perishable / Refrigerated", "Fragile", "Hazmat", "Liquid", "Oversized / ODC", "Standard Dry", "Livestock"]

export function cargoCategoryColor(tag: string): TagColor {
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
  if (state === "error") return "border-[var(--status-red-dot)] bg-[var(--status-red-bg)]"
  if (state === "ai") return "border-[var(--status-violet-fg)] bg-[var(--status-violet-bg)]"
  if (state === "verify") return "border-[var(--status-amber-dot)] bg-[var(--status-amber-bg)]"
  return "border-[var(--border-default)] bg-[var(--surface-card)]"
}

/** Mirrors the backend's createRequestSchema requiredness — kept in sync so a blocked save here
 *  never surfaces as a raw 400 instead of a highlighted field. clientName is required indirectly:
 *  the caller also needs a resolved Client (see selectedClient) before a save can proceed. */
export function validateRequestForm(f: RequestForm): RequestFormErrors {
  const e: RequestFormErrors = {}
  if (!f.clientName.trim()) e.clientName = "Select a client (or add a new one)"
  if (!f.contactPerson.trim()) e.contactPerson = "Contact person is required"
  if (!f.phone.trim()) e.phone = "Phone number is required"
  if (!f.cargoDesc.trim()) e.cargoDesc = "Cargo description is required"
  if (!f.weight || Number(f.weight) <= 0) e.weight = "Enter a weight greater than 0"
  if (!f.pickup.trim()) e.pickup = "Pickup location is required"
  if (!f.drop.trim()) e.drop = "Drop location is required"
  if (!f.pickupDT) e.pickupDT = "Requested pickup date & time is required"
  return e
}
