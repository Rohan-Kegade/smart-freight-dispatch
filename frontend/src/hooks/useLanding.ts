import { useCallback, useState } from "react"
import { useMobileNav } from "@/hooks/useMobileNav"
import { useToast } from "@/hooks/useToast"
import { faqs } from "@/lib/mock-data/landing"
import type { BillingCycle } from "@/types/landing"

const NAV_OFFSET = 70

export function useLanding() {
  const { toast, showToast } = useToast()
  const { navOpen, toggleNav, closeNav } = useMobileNav()
  const [billing, setBilling] = useState<BillingCycle>("monthly")
  const [openFaqIds, setOpenFaqIds] = useState<Set<string>>(
    () => new Set(faqs.filter((f) => f.defaultOpen).map((f) => f.id))
  )

  const scrollToId = useCallback((id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    const y = el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET
    window.scrollTo({ top: y, behavior: "smooth" })
  }, [])

  const handleNavLinkClick = useCallback(
    (id: string) => {
      closeNav()
      scrollToId(id)
    },
    [closeNav, scrollToId]
  )

  const toggleFaq = useCallback((id: string) => {
    setOpenFaqIds((cur) => {
      const next = new Set(cur)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  return {
    toast,
    showToast,
    navOpen,
    toggleNav,
    closeNav,
    billing,
    setBilling,
    openFaqIds,
    toggleFaq,
    scrollToId,
    handleNavLinkClick,
  }
}

export type UseLandingReturn = ReturnType<typeof useLanding>
