import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { useToast } from "@/hooks/useToast"
import { overrideReasonOptions } from "@/lib/mock-data/match-assign"
import { marginMeta, marginPct } from "@/lib/match-utils"
import { computeMatchScore } from "@/lib/match-scoring"
import { getMatchingConfigSync, loadMatchingConfig } from "@/services/settingsService"
import { confirmMatch, getCandidates, getRequestSummary, type CandidatesResult } from "@/services/matchService"
import { errorMessage } from "@/services/apiClient"
import { getVehicles } from "@/services/vehicleService"
import { getDrivers } from "@/services/driverService"
import { typeLabels } from "@/lib/vehicle-utils"
import type { OverrideOption } from "@/components/match-assign/ManualOverrideCard"
import type { MatchRecommendation, ModalStage, OverrideForm, PanelTab, RequestSummary, SelectedAssignment, SortKey } from "@/types/match-assign"

function blankOverride(): OverrideForm {
  return { type: "", vehicle: "", driver: "", reason: "" }
}

export function useMatchAssign() {
  const { t } = useTranslation("matchAssign")
  const { requestId } = useParams<{ requestId: string }>()
  const navigate = useNavigate()
  const { toast, showToast } = useToast()

  const [summary, setSummary] = useState<RequestSummary | null>(null)
  const [candidates, setCandidates] = useState<CandidatesResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [vehicleOptions, setVehicleOptions] = useState<(OverrideOption & { type: string })[]>([])
  const [driverOptions, setDriverOptions] = useState<OverrideOption[]>([])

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
  const [confirming, setConfirming] = useState(false)

  // Bumped whenever candidates are (re)loaded so the score recompute below re-reads Settings →
  // Matching Engine's current weights (getMatchingConfigSync() is a cached sync reader).
  const [scoreVersion, setScoreVersion] = useState(0)
  const selectedCandidate = useRef<MatchRecommendation | null>(null)

  // Dedupes concurrent calls onto the same in-flight promise — without this, React StrictMode's
  // dev-mode double-invoke of the mount effect below fires two independent loads back-to-back,
  // and getRequestSummary's route lookup is rate-limited (1 req/sec, shared globally across the
  // whole app), so the second call reliably 429s and its fallback estimate can clobber the
  // first call's real result. Reusing one in-flight promise means only one real fetch ever goes
  // out per logical "load", so a second overlapping request (StrictMode remount, or two
  // dispatchers opening the same/different request within the same second) never has anything
  // to race against.
  const inFlight = useRef<Promise<void> | null>(null)

  const load = useCallback((): Promise<void> => {
    if (!requestId) return Promise.resolve()
    if (inFlight.current) return inFlight.current

    const run = (async () => {
      setError("")
      try {
        const [summaryRes, candidatesRes, vehicles, drivers] = await Promise.all([
          getRequestSummary(requestId),
          getCandidates(requestId),
          getVehicles(),
          getDrivers(),
          loadMatchingConfig(),
        ])
        setSummary(summaryRes)
        setCandidates(candidatesRes)
        setVehicleOptions(
          vehicles
            .filter((v) => v.status === "idle")
            .map((v) => ({ id: v.id, label: `${v.regNo} · ${typeLabels[v.type]}`, type: v.type }))
        )
        setDriverOptions(drivers.filter((d) => d.status === "idle").map((d) => ({ id: d.id, label: d.name })))
        setScoreVersion((v) => v + 1)
      } catch (err) {
        setError(errorMessage(err))
      } finally {
        setLoading(false)
        inFlight.current = null
      }
    })()

    inFlight.current = run
    return run
  }, [requestId])

  useEffect(() => {
    load()
  }, [load])

  const toggleSummary = useCallback(() => setSummaryOpen((v) => !v), [])
  const onEditReq = useCallback(() => {
    if (requestId) navigate(`/requests/${requestId}/edit`)
  }, [navigate, requestId])

  const onRerun = useCallback(() => {
    if (rerunning) return
    setRerunning(true)
    load().finally(() => {
      setRerunning(false)
      showToast(t("✨ Matching re-run against current fleet availability"))
    })
  }, [rerunning, load, showToast, t])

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
      selectedCandidate.current = r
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
      showToast(t("⚠ Select a reason for the manual override first"))
      return
    }
    if (!ov.vehicle || !ov.driver) {
      showToast(t("⚠ Pick a specific vehicle and driver for a manual override"))
      return
    }
    const vehicle = vehicleOptions.find((v) => v.id === ov.vehicle)
    const driver = driverOptions.find((d) => d.id === ov.driver)
    if (!vehicle || !driver) return

    const quoted = candidates?.recommendations[0]?.quoted ?? 0
    // Manual overrides pick a vehicle the algorithm didn't rank — there's no computed cost for
    // it, so the quoted rate is used as a neutral (zero-margin) placeholder rather than a guess.
    const cost = quoted
    const m = marginMeta(cost, quoted)

    selectedCandidate.current = {
      id: vehicle.id,
      driverId: driver.id,
      rank: 0,
      score: 0,
      factors: { proximity: 0, capacityFit: 0, cargoCompatibility: 0, certificationMatch: 0, costMargin: 0, vehicleIdleTime: 0, dutyHoursBuffer: 0 },
      plate: vehicle.label.split(" · ")[0],
      type: vehicle.type as MatchRecommendation["type"],
      typeName: typeLabels[vehicle.type as keyof typeof typeLabels],
      capacity: "",
      driver: driver.label,
      initials: "",
      certs: [],
      slot: "",
      slotFit: [0, 0, 0, 0],
      explanation: "",
      cost,
      quoted,
      breakdown: [],
      warnings: [],
      driverMeta: "",
      confidenceNote: "",
      slotNote: "",
      specs: [],
    }

    openModal({
      plate: vehicle.label.split(" · ")[0],
      typeName: typeLabels[vehicle.type as keyof typeof typeLabels],
      driver: driver.label,
      slot: t("Manually selected — confirm availability directly"),
      cost: `₹${cost.toLocaleString("en-IN")}`,
      margin: m.label,
      marginColor: m.color,
      isOverride: true,
      overrideReason: ov.reason,
      typeIcon: vehicle.type as MatchRecommendation["type"],
    })
  }, [ov, vehicleOptions, driverOptions, candidates, openModal, showToast, t])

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

  const onFinalConfirm = useCallback(async () => {
    const chosen = selectedCandidate.current
    if (!requestId || !chosen) return
    setConfirming(true)
    try {
      const isOverride = !!modalSel?.isOverride
      await confirmMatch(requestId, {
        vehicleId: chosen.id,
        driverId: chosen.driverId,
        scoreSnapshot: isOverride ? { override: true, reason: modalSel?.overrideReason } : { factors: chosen.factors, score: chosen.score },
        cost: chosen.cost,
        isOverride,
        overrideReason: modalSel?.overrideReason,
      })
      setModalStage("done")
    } catch (err) {
      showToast(t("⚠ {{error}}", { error: errorMessage(err) }))
    } finally {
      setConfirming(false)
    }
  }, [requestId, modalSel, showToast, t])

  // Score comes from the Matching Engine's configured weights (Settings → Matching Engine
  // Configuration) applied to each candidate's per-factor scores, not a hardcoded number.
  const scored = useMemo(() => {
    const weights = getMatchingConfigSync().weights
    const recs = candidates?.recommendations ?? []
    return recs.map((r) => ({ ...r, score: computeMatchScore(r.factors, weights) }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidates, scoreVersion])

  const recs = useMemo(() => {
    const list = [...scored]
    if (sort === "price") list.sort((a, b) => a.cost - b.cost)
    else if (sort === "margin") list.sort((a, b) => marginPct(b.cost, b.quoted) - marginPct(a.cost, a.quoted))
    else if (sort === "soonest") list.sort((a, b) => a.slot.indexOf("Tomorrow") - b.slot.indexOf("Tomorrow") || a.slot.localeCompare(b.slot))
    else list.sort((a, b) => b.score - a.score)
    return list
  }, [scored, sort])

  const drawerRec = useMemo(() => (drawerId ? (scored.find((r) => r.id === drawerId) ?? null) : null), [scored, drawerId])

  const filteredVehicleOptions = useMemo(
    () => (ov.type ? vehicleOptions.filter((v) => v.type === ov.type) : vehicleOptions),
    [vehicleOptions, ov.type]
  )

  return {
    loading,
    error,
    summary,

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
    vehicleOptions: filteredVehicleOptions,
    driverOptions,
    overrideReasonOptions,

    tab,
    setTab,
    excluded: candidates?.excluded ?? [],

    drawerRec,
    openDrawer,
    closeDrawer,
    drawerConfirm,

    modalSel,
    modalStage,
    modalOpen: !!modalSel,
    confirming,
    confirmRecommendation,
    closeModal,
    notifyDriver,
    notifyClient,
    toggleNotifyDriver,
    toggleNotifyClient,
    onFinalConfirm,

    onViewAll: () => navigate("/requests"),
  }
}

export type UseMatchAssign = ReturnType<typeof useMatchAssign>
