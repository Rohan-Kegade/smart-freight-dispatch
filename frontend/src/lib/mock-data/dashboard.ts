import { Activity, CheckCircle2, Gauge, List, Truck, Users } from "lucide-react"
import type {
  AlertItem,
  FeedItem,
  GanttRow,
  KpiItem,
  SummaryCardData,
} from "@/types/dashboard"

export const vehicleSummary: SummaryCardData = {
  title: "Vehicles",
  icon: Truck,
  accent: "blue",
  value: 42,
  valueLabel: "total fleet",
  segments: [
    { pct: 19, color: "#16a34a", label: "Idle" },
    { pct: 71.4, color: "#2563eb", label: "On-Trip" },
    { pct: 9.6, color: "#d97706", label: "Maintenance" },
  ],
  stats: [
    { count: 8, label: "Idle", color: "#16a34a" },
    { count: 30, label: "On-Trip", color: "#2563eb" },
    { count: 4, label: "Maintenance", color: "#d97706" },
  ],
  highlights: [
    { label: "due for service", value: "3", tone: "warning" },
    { label: "compliance alerts", value: "2", tone: "critical" },
  ],
}

export const driverSummary: SummaryCardData = {
  title: "Drivers",
  icon: Users,
  accent: "violet",
  value: 35,
  valueLabel: "on roster",
  segments: [
    { pct: 25.7, color: "#16a34a", label: "Idle" },
    { pct: 62.9, color: "#2563eb", label: "On-Duty" },
    { pct: 11.4, color: "#94a3b8", label: "On-Leave" },
  ],
  stats: [
    { count: 9, label: "Idle", color: "#16a34a" },
    { count: 22, label: "On-Duty", color: "#2563eb" },
    { count: 4, label: "On-Leave", color: "#94a3b8" },
  ],
  highlights: [
    { label: "avg duty hours today", value: "6.4h", tone: "good" },
    { label: "duty-hour warnings", value: "1", tone: "warning" },
  ],
}

export const requestSummary: SummaryCardData = {
  title: "Requests",
  icon: List,
  accent: "amber",
  value: 58,
  valueLabel: "active today",
  segments: [
    { pct: 20.7, color: "#d97706", label: "Pending" },
    { pct: 58.6, color: "#2563eb", label: "In-Progress" },
    { pct: 20.7, color: "#7c3aed", label: "Scheduled" },
  ],
  stats: [
    { count: 12, label: "Pending", color: "#d97706" },
    { count: 34, label: "In-Progress", color: "#2563eb" },
    { count: 12, label: "Scheduled", color: "#7c3aed" },
  ],
}

export const onTimeCount = 28
export const delayedCount = 6

export const alerts: AlertItem[] = [
  { severity: "red", text: "3 requests unmatched > 30 min" },
  { severity: "red", text: "2 trips delayed > 45 min" },
  { severity: "amber", text: "MH-12-AB-1234 license expires in 5 days" },
  { severity: "amber", text: "Driver Ramesh nearing duty-hour limit" },
  { severity: "amber", text: "Reefer MH-14-CD-5678 service due today" },
  { severity: "amber", text: "Container MH-20-EF-9012 fitness cert in 12 days" },
]

export const ganttHourStart = 6
export const ganttHourSpan = 18

export const ganttRows: GanttRow[] = [
  { plate: "MH-12-AB-1234", vehicleType: "Flatbed", segments: [
    { type: "assigned", start: 6, end: 7.5 }, { type: "transit", start: 7.5, end: 12 },
    { type: "idle", start: 12, end: 13 }, { type: "transit", start: 13, end: 17.5 },
    { type: "idle", start: 17.5, end: 24 },
  ] },
  { plate: "MH-14-CD-5678", vehicleType: "Reefer", segments: [
    { type: "maint", start: 6, end: 10 }, { type: "idle", start: 10, end: 11 },
    { type: "assigned", start: 11, end: 12 }, { type: "transit", start: 12, end: 18 },
    { type: "idle", start: 18, end: 24 },
  ] },
  { plate: "MH-20-EF-9012", vehicleType: "Container", segments: [
    { type: "transit", start: 6, end: 11 }, { type: "idle", start: 11, end: 12.5 },
    { type: "assigned", start: 12.5, end: 13.5 }, { type: "transit", start: 13.5, end: 20 },
    { type: "idle", start: 20, end: 24 },
  ] },
  { plate: "MH-04-GH-3344", vehicleType: "Mini truck", segments: [
    { type: "idle", start: 6, end: 8 }, { type: "assigned", start: 8, end: 9 },
    { type: "transit", start: 9, end: 13 }, { type: "idle", start: 13, end: 15 },
    { type: "transit", start: 15, end: 19 }, { type: "idle", start: 19, end: 24 },
  ] },
  { plate: "MH-02-JK-7788", vehicleType: "Van", segments: [
    { type: "transit", start: 6, end: 9 }, { type: "idle", start: 9, end: 10 },
    { type: "transit", start: 10, end: 14 }, { type: "assigned", start: 14, end: 15 },
    { type: "transit", start: 15, end: 18 }, { type: "idle", start: 18, end: 24 },
  ] },
  { plate: "MH-43-LM-1122", vehicleType: "Flatbed", segments: [
    { type: "idle", start: 6, end: 7 }, { type: "transit", start: 7, end: 12 },
    { type: "idle", start: 12, end: 13 }, { type: "maint", start: 13, end: 16 },
    { type: "idle", start: 16, end: 24 },
  ] },
  { plate: "MH-12-NP-5566", vehicleType: "Container", segments: [
    { type: "assigned", start: 6, end: 7 }, { type: "transit", start: 7, end: 15 },
    { type: "idle", start: 15, end: 16 }, { type: "transit", start: 16, end: 21 },
    { type: "idle", start: 21, end: 24 },
  ] },
  { plate: "MH-14-QR-9900", vehicleType: "Reefer", segments: [
    { type: "idle", start: 6, end: 9 }, { type: "assigned", start: 9, end: 10 },
    { type: "transit", start: 10, end: 16 }, { type: "idle", start: 16, end: 18 },
    { type: "transit", start: 18, end: 22 }, { type: "idle", start: 22, end: 24 },
  ] },
  { plate: "MH-04-ST-2233", vehicleType: "Mini truck", segments: [
    { type: "transit", start: 6, end: 10 }, { type: "idle", start: 10, end: 24 },
  ] },
]

export const feedItems: FeedItem[] = [
  { severity: "red", type: "unmatched", title: "Unmatched request REQ-2041", sub: "Mumbai → Nashik · Flatbed · waiting 38 min", time: "08:12", action: "Assign now" },
  { severity: "red", type: "delay", title: "Trip TRP-1187 delayed", sub: "Mumbai → Pune · 52 min behind schedule", time: "07:48", action: "View" },
  { severity: "amber", type: "doc", title: "License expiring — MH-12-AB-1234", sub: "Flatbed truck · expires in 5 days", time: "—", action: "Renew" },
  { severity: "amber", type: "clock", title: "Duty-hour warning — Ramesh Kumar", sub: "9h 45m of 10h limit reached", time: "now", action: "Reassign" },
  { severity: "amber", type: "unmatched", title: "Unmatched request REQ-2044", sub: "Thane → Surat · Container · waiting 24 min", time: "08:26", action: "Assign now" },
  { severity: "amber", type: "doc", title: "Fitness cert — MH-20-EF-9012", sub: "Container trailer · expires in 12 days", time: "—", action: "Renew" },
]

export const kpis: KpiItem[] = [
  {
    icon: CheckCircle2,
    value: "47",
    delta: "+6",
    deltaTone: "good",
    label: "Completed trips today",
    color: "#16a34a",
    bg: "#e7f6ec",
    trend: [22, 25, 27, 26, 29, 31, 33, 35, 34, 38, 43, 47],
  },
  {
    icon: Gauge,
    value: "92%",
    delta: "+3 pts",
    deltaTone: "good",
    label: "On-time delivery rate",
    color: "#2563eb",
    bg: "#e6effd",
    trend: [86, 87, 85, 88, 87, 89, 88, 90, 89, 91, 90, 92],
  },
  {
    icon: Activity,
    value: "81%",
    delta: "34 / 42 active",
    deltaTone: "neutral",
    label: "Fleet utilization",
    color: "#7c3aed",
    bg: "#f0eafc",
    trend: [70, 74, 72, 75, 77, 76, 79, 78, 80, 79, 82, 81],
  },
]

export const bellCount = 7
