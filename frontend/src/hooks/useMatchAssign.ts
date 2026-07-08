import { useCallback, useMemo, useRef, useState } from "react"
import { useToast } from "@/hooks/useToast"
import { excludedCandidates, matchRecommendations } from "@/lib/mock-data/match-assign"
import { marginMeta, marginPct } from "@/lib/match-utils"
import { computeMatchScore } from "@/lib/match-scoring"
import { getMatchingConfigSync } from "@/services/settingsService"
import type { MatchRecommendation, ModalStage, OverrideForm, PanelTab, SelectedAssignment, SortKey } from "@/types/match-assign"

const typeNameByKey: Record<string, string> = {
  mini: "Mini Truck",
  flatbed: "Flatbed",
  reefer: "Refrigerated",
  container: "Container Trailer",
  van: "Van",
}

function blankOverride(): OverrideForm {
  return { type: "", vehicle: "", driver: "", reason: "" }
}

export function useMatchAssign() {
  const { toast, showToast } = useToast()

  const [summaryOpen, setSummaryOpen] = useState(false)
  const [sort, setSort] = useState<SortKey>("best")
  const [breakdowns, setBreakdowns] = useState<Record<string, boolean>>({})
  const [overrideOpen, setOverrideOpen] = useState(false)
  const [ov, setOv] = useState<OverrideForm>(blankOverride)
  const [tab, setTab] = useState<PanelTab>("map")
  const [rerunning, setRerunning] = useState(false)
  const [drawerId, setDrawerId] = useState<string | null>(null)
  const [modalSel, setModalSel] = useState<SelectedAssignment | null>(null)
  const [modalStage, setModalStage] = useState<ModalStage>("confirm")
  const [notifyDriver, setNotifyDriver] = useState(true)
  const [notifyClient, setNotifyClient] = useState(true)

  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  // Bumped on rerun so the score recompute below picks up any Matching Engine weight
  // changes made in Settings since this screen was last scored.
  const [scoreVersion, setScoreVersion] = useState(0)

  const toggleSummary = useCallback(() => setSummaryOpen((v) => !v), [])
  const onEditReq = useCallback(() => showToast("▸ Opening request form…"), [showToast])

  const onRerun = useCallback(() => {
    setRerunning((current) => {
      if (current) return current
      const t = setTimeout(() => {
        setRerunning(false)
        setScoreVersion((v) => v + 1)
        showToast("✨ Matching re-run — 4 recommendations updated")
      }, 1500)
      timers.current.push(t)
      return true
    })
  }, [showToast])

  const toggleBreakdown = useCallback((id: string) => {
    setBreakdowns((b) => {
      const next = { ...b }
      if (next[id]) delete next[id]
      else next[id] = true
      return next
    })
  }, [])

  const toggleOverride = useCallback(() => setOverrideOpen((v) => !v), [])
  const setOvField = useCallback(<K extends keyof OverrideForm>(key: K, value: OverrideForm[K]) => {
    setOv((o) => ({ ...o, [key]: value }))
  }, [])

  const openModal = useCallback((sel: SelectedAssignment) => {
    setModalSel(sel)
    setModalStage("confirm")
    setNotifyDriver(true)
    setNotifyClient(true)
  }, [])
  const closeModal = useCallback(() => {
    setModalSel(null)
    setModalStage("confirm")
  }, [])

  const confirmRecommendation = useCallback(
    (r: MatchRecommendation) => {
      const m = marginMeta(r.cost, r.quoted)
      openModal({
        plate: r.plate,
        typeName: r.typeName,
        driver: r.driver,
        slot: r.slot,
        cost: `₹${r.cost.toLocaleString("en-IN")}`,
        margin: m.label,
        marginColor: m.color,
        isOverride: false,
        typeIcon: r.type,
      })
    },
    [openModal]
  )

  const onOverrideConfirm = useCallback(() => {
    if (!ov.reason) {
      showToast("⚠ Select a reason for the manual override first")
      return
    }
    openModal({
      plate: ov.vehicle || "Manually selected vehicle",
      typeName: ov.type ? typeNameByKey[ov.type] : "Any type",
      driver: ov.driver || "Manually selected driver",
      slot: "Today, 14:30 → est. 20:30",
      cost: "₹19,000",
      margin: "+₹3,000",
      marginColor: "var(--status-green-dot)",
      isOverride: true,
      overrideReason: ov.reason,
      typeIcon: "reefer",
    })
  }, [ov, openModal, showToast])

  const openDrawer = useCallback((id: string) => setDrawerId(id), [])
  const closeDrawer = useCallback(() => setDrawerId(null), [])

  const drawerConfirm = useCallback(
    (r: MatchRecommendation) => {
      setDrawerId(null)
      confirmRecommendation(r)
    },
    [confirmRecommendation]
  )

  const toggleNotifyDriver = useCallback(() => setNotifyDriver((v) => !v), [])
  const toggleNotifyClient = useCallback(() => setNotifyClient((v) => !v), [])
  const onFinalConfirm = useCallback(() => setModalStage("done"), [])

  // Score comes from the Matching Engine's configured weights (Settings → Matching Engine
  // Configuration) applied to each candidate's per-factor scores, not a hardcoded number.
  const scored = useMemo(() => {
    const weights = getMatchingConfigSync().weights
    return matchRecommendations.map((r) => ({ ...r, score: computeMatchScore(r.factors, weights) }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scoreVersion])

  const recs = useMemo(() => {
    const list = [...scored]
    if (sort === "price") list.sort((a, b) => a.cost - b.cost)
    else if (sort === "margin") list.sort((a, b) => marginPct(b.cost, b.quoted) - marginPct(a.cost, a.quoted))
    else if (sort === "soonest") list.sort((a, b) => a.slot.indexOf("Tomorrow") - b.slot.indexOf("Tomorrow") || a.slot.localeCompare(b.slot))
    else list.sort((a, b) => b.score - a.score)
    return list
  }, [scored, sort])

  const drawerRec = useMemo(() => (drawerId ? (scored.find((r) => r.id === drawerId) ?? null) : null), [scored, drawerId])

  return {
    toast,
    showToast,

    summaryOpen,
    toggleSummary,
    onEditReq,

    rerunning,
    onRerun,

    sort,
    setSort,
    recs,
    breakdowns,
    toggleBreakdown,

    overrideOpen,
    toggleOverride,
    ov,
    setOvField,
    onOverrideConfirm,

    tab,
    setTab,
    excluded: excludedCandidates,

    drawerRec,
    openDrawer,
    closeDrawer,
    drawerConfirm,

    modalSel,
    modalStage,
    modalOpen: !!modalSel,
    confirmRecommendation,
    closeModal,
    notifyDriver,
    notifyClient,
    toggleNotifyDriver,
    toggleNotifyClient,
    onFinalConfirm,
  }
}

export type UseMatchAssign = ReturnType<typeof useMatchAssign>
