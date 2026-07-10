import type { AlertItem } from "@/types/dashboard"

export const alerts: AlertItem[] = [
  { severity: "red", text: "3 requests unmatched > 30 min" },
  { severity: "red", text: "2 trips delayed > 45 min" },
  { severity: "amber", text: "MH-12-AB-1234 license expires in 5 days" },
  { severity: "amber", text: "Driver Ramesh nearing duty-hour limit" },
  { severity: "amber", text: "Reefer MH-14-CD-5678 service due today" },
  { severity: "amber", text: "Container MH-20-EF-9012 fitness cert in 12 days" },
]

export const bellCount = 7
