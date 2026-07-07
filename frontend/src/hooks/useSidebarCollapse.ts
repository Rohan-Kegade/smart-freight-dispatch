import { useCallback, useEffect, useState } from "react"

const STORAGE_KEY = "fleetline:sidebar-collapsed"

function readInitial(): boolean {
  if (typeof window === "undefined") return false
  return window.localStorage.getItem(STORAGE_KEY) === "1"
}

export function useSidebarCollapse() {
  const [collapsed, setCollapsed] = useState(readInitial)

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, collapsed ? "1" : "0")
  }, [collapsed])

  const toggleCollapsed = useCallback(() => setCollapsed((v) => !v), [])

  return { collapsed, toggleCollapsed }
}
