import { useCallback, useEffect, useMemo, useState } from "react"
import { errorMessage } from "@/services/apiClient"
import { getNotifications } from "@/services/notificationService"
import type { FeedItemType, NotificationItem, Severity } from "@/types/dashboard"

const READ_IDS_KEY = "fleetline:notifications-read"

function readStoredIds(): Set<string> {
  if (typeof window === "undefined") return new Set()
  try {
    const raw = window.localStorage.getItem(READ_IDS_KEY)
    return new Set(raw ? (JSON.parse(raw) as string[]) : [])
  } catch {
    return new Set()
  }
}

export type ReadFilter = "all" | "unread"

export function useNotifications() {
  const [items, setItems] = useState<NotificationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [readIds, setReadIds] = useState<Set<string>>(readStoredIds)

  const [fType, setFType] = useState<FeedItemType | "">("")
  const [fSeverity, setFSeverity] = useState<Severity | "">("")
  const [readFilter, setReadFilter] = useState<ReadFilter>("all")

  const loadNotifications = useCallback(() => {
    setLoading(true)
    setError(null)
    return getNotifications()
      .then((res) => setItems(res))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    void loadNotifications()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const persistReadIds = useCallback((next: Set<string>) => {
    setReadIds(next)
    window.localStorage.setItem(READ_IDS_KEY, JSON.stringify([...next]))
  }, [])

  const markRead = useCallback(
    (id: string) => {
      if (readIds.has(id)) return
      persistReadIds(new Set(readIds).add(id))
    },
    [readIds, persistReadIds]
  )

  const markAllRead = useCallback(() => {
    persistReadIds(new Set(items.map((i) => i.id)))
  }, [items, persistReadIds])

  const unreadCount = useMemo(() => items.filter((i) => !readIds.has(i.id)).length, [items, readIds])

  const visibleItems = useMemo(() => {
    return items.filter((i) => {
      if (fType && i.type !== fType) return false
      if (fSeverity && i.severity !== fSeverity) return false
      if (readFilter === "unread" && readIds.has(i.id)) return false
      return true
    })
  }, [items, fType, fSeverity, readFilter, readIds])

  return {
    loading,
    error,
    reload: loadNotifications,
    items,
    visibleItems,
    unreadCount,
    isRead: (id: string) => readIds.has(id),
    markRead,
    markAllRead,
    fType,
    setFType,
    fSeverity,
    setFSeverity,
    readFilter,
    setReadFilter,
  }
}

export type UseNotifications = ReturnType<typeof useNotifications>
