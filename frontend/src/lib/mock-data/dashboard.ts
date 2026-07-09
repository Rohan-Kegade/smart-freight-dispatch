import { Activity, CheckCircle2, Gauge } from "lucide-react"
import type {
  AlertItem,
  FeedItem,
  KpiItem,
} from "@/types/dashboard"

export const alerts: AlertItem[] = [
  { severity: "red", text: "3 requests unmatched > 30 min" },
  { severity: "red", text: "2 trips delayed > 45 min" },
  { severity: "amber", text: "MH-12-AB-1234 license expires in 5 days" },
  { severity: "amber", text: "Driver Ramesh nearing duty-hour limit" },
  { severity: "amber", text: "Reefer MH-14-CD-5678 service due today" },
  { severity: "amber", text: "Container MH-20-EF-9012 fitness cert in 12 days" },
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
