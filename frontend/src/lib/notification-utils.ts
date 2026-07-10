import { Clock, FileText, SearchX, TriangleAlert } from "lucide-react"
import type { FeedItem, FeedItemType, Severity } from "@/types/dashboard"

export interface NotificationRoute {
  path: string
  state: Record<string, unknown>
}

export const severityStyle: Record<Severity, { c: string; bg: string; border: string }> = {
  red: { c: "var(--status-red-fg)", bg: "var(--status-red-bg)", border: "var(--status-red-bg)" },
  amber: { c: "var(--status-amber-fg)", bg: "var(--status-amber-bg)", border: "var(--status-amber-bg)" },
}

export const feedItemIcon: Record<FeedItemType, typeof SearchX> = {
  unmatched: SearchX,
  delay: Clock,
  doc: FileText,
  clock: TriangleAlert,
}

export const feedItemTypeLabel: Record<FeedItemType, string> = {
  unmatched: "Unmatched",
  delay: "Delay",
  doc: "Document",
  clock: "Duty hours",
}

/** Shared by the Dashboard's Needs Attention card and the Notifications page — both
 *  navigate to the same destination for the same item type, so the routing rule lives once. */
export function resolveNotificationRoute(item: FeedItem): NotificationRoute | null {
  if (item.type === "delay" && item.tripId) return { path: "/tracking", state: { openTripId: item.tripId } }
  if (item.type === "unmatched" && item.requestId) return { path: "/requests", state: { presetSearch: item.requestId } }
  if (item.type === "doc" && item.vehicleId) return { path: "/fleet", state: { openVehicleId: item.vehicleId } }
  if (item.type === "doc" && item.driverId) return { path: "/drivers", state: { openDriverId: item.driverId, tab: "license" } }
  if (item.type === "clock" && item.driverId) return { path: "/drivers", state: { openDriverId: item.driverId, tab: "duty" } }
  return null
}
