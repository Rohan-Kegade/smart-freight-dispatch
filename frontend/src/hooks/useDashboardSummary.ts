import { useEffect, useState } from "react"
import { List, Truck, Users } from "lucide-react"
import { errorMessage } from "@/services/apiClient"
import { getVehicles } from "@/services/vehicleService"
import { getDrivers } from "@/services/driverService"
import { getRequests } from "@/services/requestService"
import { daysUntil as vehicleDaysUntil, vehicleCompliance } from "@/lib/vehicle-utils"
import { dutyDayLimit, dutyWeekLimit } from "@/lib/driver-utils"
import type { Vehicle } from "@/types/vehicle"
import type { Driver } from "@/types/driver"
import type { TransportRequest } from "@/types/request"
import type { SummaryCardData } from "@/types/dashboard"

function pct(count: number, total: number): number {
  return total > 0 ? Math.round((count / total) * 1000) / 10 : 0
}

function buildVehicleSummary(vehicles: Vehicle[]): SummaryCardData {
  const idle = vehicles.filter((v) => v.status === "idle").length
  const ontrip = vehicles.filter((v) => v.status === "ontrip").length
  const maintenance = vehicles.filter((v) => v.status === "maintenance").length
  const value = idle + ontrip + maintenance

  const dueForService = vehicles.filter((v) => {
    const d = vehicleDaysUntil(v.nextServiceDate)
    return d !== null && d <= 7
  }).length
  const complianceAlerts = vehicles.filter((v) => vehicleCompliance(v) !== "valid").length

  return {
    title: "Vehicles",
    icon: Truck,
    accent: "blue",
    value,
    valueLabel: "total fleet",
    segments: [
      { pct: pct(idle, value), color: "#16a34a", label: "Idle" },
      { pct: pct(ontrip, value), color: "#2563eb", label: "On-Trip" },
      { pct: pct(maintenance, value), color: "#d97706", label: "Maintenance" },
    ],
    stats: [
      { count: idle, label: "Idle", color: "#16a34a" },
      { count: ontrip, label: "On-Trip", color: "#2563eb" },
      { count: maintenance, label: "Maintenance", color: "#d97706" },
    ],
    highlights: [
      { label: "due for service", value: String(dueForService), tone: dueForService > 0 ? "warning" : "good" },
      { label: "compliance alerts", value: String(complianceAlerts), tone: complianceAlerts > 0 ? "critical" : "good" },
    ],
  }
}

function buildDriverSummary(drivers: Driver[]): SummaryCardData {
  const idle = drivers.filter((d) => d.status === "idle").length
  const onduty = drivers.filter((d) => d.status === "onduty").length
  const onleave = drivers.filter((d) => d.status === "onleave").length
  const value = idle + onduty + onleave

  const rostered = drivers.filter((d) => d.status !== "inactive")
  const avgDutyToday = rostered.length > 0 ? rostered.reduce((sum, d) => sum + d.dutyToday, 0) / rostered.length : 0
  const dayLimit = dutyDayLimit()
  const weekLimit = dutyWeekLimit()
  const dutyWarnings = drivers.filter((d) => d.dutyToday / dayLimit >= 0.85 || d.dutyWeek / weekLimit >= 0.85).length

  return {
    title: "Drivers",
    icon: Users,
    accent: "violet",
    value,
    valueLabel: "on roster",
    segments: [
      { pct: pct(idle, value), color: "#16a34a", label: "Idle" },
      { pct: pct(onduty, value), color: "#2563eb", label: "On-Duty" },
      { pct: pct(onleave, value), color: "#94a3b8", label: "On-Leave" },
    ],
    stats: [
      { count: idle, label: "Idle", color: "#16a34a" },
      { count: onduty, label: "On-Duty", color: "#2563eb" },
      { count: onleave, label: "On-Leave", color: "#94a3b8" },
    ],
    highlights: [
      { label: "avg duty hours today", value: `${avgDutyToday.toFixed(1)}h`, tone: "good" },
      { label: "duty-hour warnings", value: String(dutyWarnings), tone: dutyWarnings > 0 ? "warning" : "good" },
    ],
  }
}

interface RequestSummaryResult {
  summary: SummaryCardData
  onTimeCount: number
  delayedCount: number
}

function buildRequestSummary(requests: TransportRequest[]): RequestSummaryResult {
  const pending = requests.filter((r) => r.status === "pending").length
  const inprogress = requests.filter((r) => r.status === "inprogress").length
  const scheduled = requests.filter((r) => r.status === "scheduled").length
  const value = pending + inprogress + scheduled

  const inProgressRequests = requests.filter((r) => r.status === "inprogress")
  const delayedCount = inProgressRequests.filter((r) => r.delayed).length
  const onTimeCount = inProgressRequests.length - delayedCount

  const summary: SummaryCardData = {
    title: "Requests",
    icon: List,
    accent: "amber",
    value,
    valueLabel: "active today",
    segments: [
      { pct: pct(pending, value), color: "#d97706", label: "Pending" },
      { pct: pct(inprogress, value), color: "#2563eb", label: "In-Progress" },
      { pct: pct(scheduled, value), color: "#7c3aed", label: "Scheduled" },
    ],
    stats: [
      { count: pending, label: "Pending", color: "#d97706" },
      { count: inprogress, label: "In-Progress", color: "#2563eb" },
      { count: scheduled, label: "Scheduled", color: "#7c3aed" },
    ],
  }

  return { summary, onTimeCount, delayedCount }
}

export function useDashboardSummary() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [vehicleSummary, setVehicleSummary] = useState<SummaryCardData | null>(null)
  const [driverSummary, setDriverSummary] = useState<SummaryCardData | null>(null)
  const [requestSummary, setRequestSummary] = useState<SummaryCardData | null>(null)
  const [onTimeCount, setOnTimeCount] = useState(0)
  const [delayedCount, setDelayedCount] = useState(0)

  useEffect(() => {
    let alive = true
    Promise.all([getVehicles(), getDrivers(), getRequests()])
      .then(([vehicles, drivers, requests]) => {
        if (!alive) return
        setVehicleSummary(buildVehicleSummary(vehicles))
        setDriverSummary(buildDriverSummary(drivers))
        const result = buildRequestSummary(requests)
        setRequestSummary(result.summary)
        setOnTimeCount(result.onTimeCount)
        setDelayedCount(result.delayedCount)
        setLoading(false)
      })
      .catch((err) => {
        if (!alive) return
        setError(errorMessage(err))
        setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  return { loading, error, vehicleSummary, driverSummary, requestSummary, onTimeCount, delayedCount }
}
