import { useCallback, useState } from "react"

export function useMobileNav() {
  const [navOpen, setNavOpen] = useState(false)

  const toggleNav = useCallback(() => setNavOpen((v) => !v), [])
  const closeNav = useCallback(() => setNavOpen(false), [])

  return { navOpen, toggleNav, closeNav }
}
