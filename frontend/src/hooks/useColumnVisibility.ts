import { useCallback, useEffect, useState } from "react"

export interface ColumnDef {
  key: string
  label: string
}

function loadHidden(storageKey: string): Set<string> {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) return new Set(JSON.parse(raw) as string[])
  } catch {
    // localStorage unavailable or the saved value is malformed — fall back to "all visible"
  }
  return new Set()
}

/** Per-table column show/hide state, persisted to localStorage under `storageKey` so a user's
 *  choice survives reloads. Only tracks *hidden* keys — columns added to a table later (a new
 *  `key` no existing localStorage entry mentions) default to visible automatically. */
export function useColumnVisibility(storageKey: string) {
  const [hidden, setHidden] = useState<Set<string>>(() => loadHidden(storageKey))

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify([...hidden]))
    } catch {
      // ignore write failures (private browsing / storage quota)
    }
  }, [storageKey, hidden])

  const isVisible = useCallback((key: string) => !hidden.has(key), [hidden])
  const toggleColumn = useCallback((key: string) => {
    setHidden((h) => {
      const next = new Set(h)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }, [])
  const resetColumns = useCallback(() => setHidden(new Set()), [])
  const hiddenCount = hidden.size

  return { isVisible, toggleColumn, resetColumns, hiddenCount }
}

export type UseColumnVisibility = ReturnType<typeof useColumnVisibility>
