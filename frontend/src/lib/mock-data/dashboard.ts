import { Activity, CheckCircle2, Gauge } from "lucide-react"
import type { AlertItem, KpiItem } from "@/types/dashboard"

export const alerts: AlertItem[] = [
  { severity: "red", text: "3 requests unmatched > 30 min" },
  { severity: "red", text: "2 trips delayed > 45 min" },
  { severity: "amber", text: "MH-12-AB-1234 license expires in 5 days" },
  { severity: "amber", text: "Driver Ramesh nearing duty-hour limit" },
  { severity: "amber", text: "Reefer MH-14-CD-5678 service due today" },
  { severity: "amber", text: "Container MH-20-EF-9012 fitness cert in 12 days" },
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
