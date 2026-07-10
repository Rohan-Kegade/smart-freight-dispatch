import { apiGet } from "@/services/apiClient"
import type { NotificationItem } from "@/types/dashboard"

interface ListResponse {
  items: NotificationItem[]
}

export async function getNotifications(): Promise<NotificationItem[]> {
  const res = await apiGet<ListResponse>("/api/notifications")
  return res.items
}
