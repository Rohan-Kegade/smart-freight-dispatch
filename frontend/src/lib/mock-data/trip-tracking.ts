import type { Milestone, Trip, TripException } from "@/types/trip-tracking"
import type { VehicleType } from "@/types/vehicle"

function trip(
  id: string,
  client: string,
  vehicle: string,
  driver: string,
  initials: string,
  phone: string,
  type: VehicleType,
  origin: string,
  dest: string,
  milestone: Milestone,
  plannedEta: string,
  curEta: string,
  deltaMin: number,
  updateMin: number,
  cargo: string
): Trip {
  return { id, client, vehicle, driver, initials, phone, type, origin, dest, milestone, plannedEta, curEta, deltaMin, updateMin, cargo }
}

export const initialTrips: Trip[] = [
  trip("REQ-1038", "BigBasket", "MH-14-CD-5678", "Imran Shaikh", "IS", "+91 97••• ••330", "reefer", "Nashik", "Mumbai", "transit", "11:30", "11:25", -5, 8, "Fresh produce (chilled)"),
  trip("REQ-1036", "Blue Star Pharma", "MH-14-EG-5050", "Deepak Jadhav", "DJ", "+91 99••• ••455", "reefer", "Mumbai", "Pune", "transit", "13:00", "14:30", 90, 4, "Vaccines (cold chain)"),
  trip("REQ-1037", "CONCOR", "MH-20-EF-9012", "Ganesh Kale", "GK", "+91 98••• ••120", "container", "Pune", "JNPT", "transit", "15:00", "15:05", 5, 11, "Export 40ft"),
  trip("REQ-1035", "Flipkart", "MH-04-GH-3344", "Anil More", "AM", "+91 98••• ••771", "mini", "Pune", "Pimpri", "drop", "13:15", "13:10", -5, 2, "Last-mile parcels"),
  trip("REQ-1051", "Zepto", "MH-14-QR-9900", "Farhan Khan", "FK", "+91 98••• ••210", "reefer", "Pune", "Mumbai", "pickup", "12:00", "12:20", 20, 6, "Frozen foods"),
  trip("REQ-1052", "L&T Construction", "MH-12-AB-1234", "Ramesh Kumar", "RK", "+91 99••• ••012", "flatbed", "Mumbai", "Nashik", "transit", "17:00", "19:10", 130, 63, "Precast beams"),
  trip("REQ-1053", "Amazon Logistics", "MH-04-ST-2233", "Suresh Patil", "SP", "+91 98••• ••556", "mini", "Pune", "Kharadi", "transit", "16:45", "16:40", -5, 3, "Parcels"),
  trip("REQ-1054", "DP World", "MH-12-NP-5566", "Vijay Rao", "VR", "+91 98••• ••889", "container", "JNPT", "Nagpur", "pickup", "17:30", "17:30", 0, 5, "40ft high-cube"),
  trip("REQ-1055", "Licious", "MH-14-YZ-8899", "Anil More", "AM", "+91 98••• ••771", "reefer", "Pune", "Thane", "transit", "18:20", "18:55", 35, 9, "Meat (chilled)"),
  trip("REQ-1056", "Swiggy Instamart", "MH-31-XX-7001", "Deepak Jadhav", "DJ", "+91 99••• ••455", "mini", "Pune", "Aundh", "drop", "18:00", "17:58", -2, 4, "Groceries"),
  trip("REQ-1057", "Gateway Distriparks", "MH-20-FH-6060", "Farhan Khan", "FK", "+91 98••• ••210", "container", "Thane", "Surat", "transit", "22:00", "23:40", 100, 47, "Hazmat (Class 3)"),
  trip("REQ-1058", "Porter", "MH-02-JK-7788", "Ganesh Kale", "GK", "+91 98••• ••120", "van", "Pune", "Hinjewadi", "transit", "19:30", "19:25", -5, 7, "General cargo"),
  trip("REQ-1059", "UltraTech", "MH-12-DF-4040", "Vijay Rao", "VR", "+91 98••• ••889", "flatbed", "Pune", "Aurangabad", "pickup", "07:30", "07:45", 15, 1, "Bulk cement"),
]

function exception(
  id: string,
  tripId: string,
  client: string,
  vehicle: string,
  driver: string,
  type: TripException["type"],
  sev: TripException["sev"],
  description: string,
  suggestion: string,
  raisedMin: number,
  status: TripException["status"],
  resolvedMin?: number
): TripException {
  return { id, tripId, client, vehicle, driver, type, sev, description, suggestion, raisedMin, status, resolvedMin }
}

export const initialExceptions: TripException[] = [
  exception(
    "EX-207",
    "REQ-1052",
    "L&T Construction",
    "MH-12-AB-1234",
    "Ramesh Kumar",
    "breakdown",
    "critical",
    "Driver reported a flat tyre near Panvel toll plaza. Awaiting roadside assistance; ETA delayed by ~1.5 hrs. Cargo (precast beams) unaffected.",
    "Consider notifying client of revised ETA now. If delay exceeds 2 hrs, reassign nearby idle vehicle MH-14-XY-2233 (18 km away) to protect the delivery window.",
    63,
    "open"
  ),
  exception(
    "EX-206",
    "REQ-1036",
    "Blue Star Pharma",
    "MH-14-EG-5050",
    "Deepak Jadhav",
    "delay",
    "critical",
    "Cold-chain shipment running 90 min late due to heavy congestion on the Expressway. Temperature holding within range, but delivery SLA at risk.",
    "Notify the client proactively — pharma SLAs are strict. Reefer temp is stable, so no reassignment needed unless delay grows past 2 hrs.",
    34,
    "open"
  ),
  exception(
    "EX-205",
    "REQ-1057",
    "Gateway Distriparks",
    "MH-20-FH-6060",
    "Farhan Khan",
    "delay",
    "warning",
    "Hazmat container trip slipping ~100 min behind schedule after a mandatory inspection stop at the state border.",
    "Delay is within tolerance for this lane. Send an automated ETA update to the client; no action needed unless it worsens.",
    47,
    "open"
  ),
  exception(
    "EX-204",
    "REQ-1055",
    "Licious",
    "MH-14-YZ-8899",
    "Anil More",
    "unresponsive",
    "warning",
    "No GPS ping or status update from the driver in 35 minutes. Last known location was on-route near Kalyan.",
    "Attempt to call the driver. If unreachable within 15 min, escalate to the depot supervisor and consider a welfare check.",
    22,
    "open"
  ),
  exception(
    "EX-203",
    "REQ-1039",
    "Zepto",
    "MH-14-QR-9900",
    "Farhan Khan",
    "deviation",
    "warning",
    "Vehicle deviated ~4 km from the optimal route near Chembur — likely avoiding a road closure.",
    "Minor deviation, ETA impact negligible. Monitor; no action required.",
    120,
    "resolved",
    78
  ),
]
