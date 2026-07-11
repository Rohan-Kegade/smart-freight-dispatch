import { useCallback, useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { useToast } from "@/hooks/useToast"
import { errorMessage } from "@/services/apiClient"
import { getTrips, updateTripMilestone } from "@/services/tripService"
import { createTripException, getTripExceptions, resolveTripException } from "@/services/tripExceptionService"
import { isDelayed, milestoneLabel, nextMilestone } from "@/lib/trip-tracking-utils"
import type {
  ExceptionSeverity,
  ExceptionStatusFilter,
  ExceptionType,
  FlagModalState,
  Milestone,
  MilestoneFilter,
  PunctualityFilter,
  TrackingTab,
  Trip,
  TripException,
  UpdateModalState,
} from "@/types/trip-tracking"
import type { VehicleType } from "@/types/vehicle"

function nowTimestampLocal(): string {
  const now = new Date()
  now.setSeconds(0, 0)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`
}

export function useTripTracking() {
  const { t: tr } = useTranslation("tripTracking")
  const { toast, showToast } = useToast()

  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [exceptions, setExceptions] = useState<TripException[]>([])
  const [excLoading, setExcLoading] = useState(true)
  const [excError, setExcError] = useState<string | null>(null)
  const [tab, setTab] = useState<TrackingTab>("active")

  const [search, setSearch] = useState("")
  const [fMilestone, setFMilestone] = useState<MilestoneFilter>("all")
  const [fPunct, setFPunct] = useState<PunctualityFilter>("all")
  const [fType, setFType] = useState<VehicleType | "">("")

  const [eType, setEType] = useState<ExceptionType | "">("")
  const [eSeverity, setESeverity] = useState<ExceptionSeverity | "">("")
  const [eStatus, setEStatus] = useState<ExceptionStatusFilter>("open")

  const [lastUpdatedSec, setLastUpdatedSec] = useState(12)
  const [refreshing, setRefreshing] = useState(false)

  const [drawerTripId, setDrawerTripId] = useState<string | null>(null)
  const [updateModal, setUpdateModal] = useState<UpdateModalState | null>(null)
  const [flagModal, setFlagModal] = useState<FlagModalState | null>(null)

  const fetchTrips = useCallback(() => {
    return getTrips().then((ts) => {
      setTrips(ts)
      setLastUpdatedSec(0)
    })
  }, [])

  useEffect(() => {
    let alive = true
    fetchTrips()
      .catch((err) => {
        if (alive) setError(errorMessage(err))
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [fetchTrips])

  const fetchExceptions = useCallback(() => {
    return getTripExceptions().then((es) => setExceptions(es))
  }, [])

  useEffect(() => {
    let alive = true
    fetchExceptions()
      .catch((err) => {
        if (alive) setExcError(errorMessage(err))
      })
      .finally(() => {
        if (alive) setExcLoading(false)
      })
    return () => {
      alive = false
    }
  }, [fetchExceptions])

  useEffect(() => {
    const t = setInterval(() => setLastUpdatedSec((s) => s + 5), 5000)
    return () => clearInterval(t)
  }, [])

  const lastUpdated =
    lastUpdatedSec < 60 ? tr("{{sec}} sec ago", { sec: lastUpdatedSec }) : tr("{{min}} min ago", { min: Math.floor(lastUpdatedSec / 60) })

  const onRefresh = useCallback(() => {
    setRefreshing(true)
    Promise.all([fetchTrips(), fetchExceptions()])
      .then(() => showToast(tr("↻ Trip data refreshed")))
      .catch((err) => showToast(`⚠ ${errorMessage(err)}`))
      .finally(() => setRefreshing(false))
  }, [fetchTrips, fetchExceptions, showToast, tr])

  // ---- active trips ----
  const activeTrips = useMemo(() => trips.filter((t) => t.milestone !== "delivered"), [trips])
  const onTimeCount = useMemo(() => activeTrips.filter((t) => !isDelayed(t)).length, [activeTrips])
  const delayedCount = activeTrips.length - onTimeCount
  const completedToday = trips.filter((t) => t.milestone === "delivered").length

  const shownTrips = useMemo(() => {
    return activeTrips.filter((t) => {
      if (fMilestone !== "all" && t.milestone !== fMilestone) return false
      if (fPunct === "delayed" && !isDelayed(t)) return false
      if (fPunct === "ontime" && isDelayed(t)) return false
      if (fType && t.type !== fType) return false
      if (search) {
        const q = search.toLowerCase()
        if (!(t.id.toLowerCase().includes(q) || t.client.toLowerCase().includes(q) || t.vehicle.toLowerCase().includes(q))) return false
      }
      return true
    })
  }, [activeTrips, fMilestone, fPunct, fType, search])

  // ---- exceptions ----
  const passExc = useCallback(
    (e: TripException) => {
      if (eType && e.type !== eType) return false
      if (eSeverity && e.sev !== eSeverity) return false
      return true
    },
    [eType, eSeverity]
  )
  const openExceptions = useMemo(() => exceptions.filter((e) => e.status === "open"), [exceptions])
  const openExcCount = openExceptions.length
  const showOpen = eStatus !== "resolved"
  const showResolved = eStatus === "resolved" || eStatus === "all"
  const visibleOpen = useMemo(() => (showOpen ? exceptions.filter((e) => e.status === "open" && passExc(e)) : []), [showOpen, exceptions, passExc])
  const visibleResolved = useMemo(
    () => (showResolved ? exceptions.filter((e) => e.status === "resolved" && passExc(e)) : []),
    [showResolved, exceptions, passExc]
  )
  const noOpenExc = visibleOpen.length === 0 && eStatus === "open"
  const hasResolvedSection = showResolved && visibleResolved.length > 0

  // ---- drawer ----
  const drawerTrip = useMemo(() => (drawerTripId ? (trips.find((t) => t.id === drawerTripId) ?? null) : null), [drawerTripId, trips])
  const closeDrawer = useCallback(() => setDrawerTripId(null), [])
  const onRowClick = useCallback((id: string) => setDrawerTripId(id), [])

  // ---- update modal ----
  const openUpdate = useCallback(
    (id: string) => {
      const t = trips.find((x) => x.id === id)
      if (!t) return
      setDrawerTripId(null)
      setUpdateModal({ tripId: id, target: nextMilestone(t.milestone), timestamp: nowTimestampLocal(), note: "", recipient: "", pod: false })
    },
    [trips]
  )
  const closeUpdateModal = useCallback(() => setUpdateModal(null), [])
  const setUpdateTarget = useCallback((target: Milestone) => setUpdateModal((m) => (m ? { ...m, target } : m)), [])
  const setUpdateTimestamp = useCallback((timestamp: string) => setUpdateModal((m) => (m ? { ...m, timestamp } : m)), [])
  const setUpdateNote = useCallback((note: string) => setUpdateModal((m) => (m ? { ...m, note } : m)), [])
  const setUpdateRecipient = useCallback((recipient: string) => setUpdateModal((m) => (m ? { ...m, recipient } : m)), [])
  const toggleUpdatePod = useCallback(() => setUpdateModal((m) => (m ? { ...m, pod: !m.pod } : m)), [])

  const saveUpdate = useCallback(() => {
    if (!updateModal) return
    const { tripId, target } = updateModal
    setUpdateModal(null)
    updateTripMilestone(tripId, target)
      .then((updated) => {
        setTrips((ts) => ts.map((t) => (t.id === tripId ? updated : t)))
        if (target === "delivered") showToast(tr("✓ {{tripId}} marked Delivered — trip completed", { tripId }))
        else showToast(tr("✓ {{tripId}} advanced to {{stage}}", { tripId, stage: tr(milestoneLabel[target]) }))
      })
      .catch((err) => showToast(`⚠ ${errorMessage(err)}`))
  }, [updateModal, showToast, tr])

  // ---- flag modal ----
  const openFlag = useCallback((id: string) => {
    setDrawerTripId(null)
    setFlagModal({ tripId: id, type: "delay", sev: "warning", desc: "" })
  }, [])
  const closeFlagModal = useCallback(() => setFlagModal(null), [])
  const setFlagType = useCallback((type: ExceptionType) => setFlagModal((m) => (m ? { ...m, type } : m)), [])
  const setFlagSeverity = useCallback((sev: ExceptionSeverity) => setFlagModal((m) => (m ? { ...m, sev } : m)), [])
  const setFlagDesc = useCallback((desc: string) => setFlagModal((m) => (m ? { ...m, desc } : m)), [])

  const createException = useCallback(() => {
    if (!flagModal) return
    const trip = trips.find((x) => x.id === flagModal.tripId)
    if (!trip) return
    if (!flagModal.desc.trim()) {
      showToast(tr("⚠ Add a description first"))
      return
    }
    createTripException(flagModal.tripId, flagModal.type, flagModal.sev, flagModal.desc)
      .then((exc) => {
        setExceptions((es) => [exc, ...es])
        setFlagModal(null)
        setTab("exceptions")
        showToast(tr("⚑ Exception {{excId}} created for {{tripId}}", { excId: exc.id, tripId: trip.id }))
      })
      .catch((err) => showToast(`⚠ ${errorMessage(err)}`))
  }, [flagModal, trips, showToast, tr])

  const resolveException = useCallback(
    (id: string) => {
      resolveTripException(id)
        .then((updated) => {
          setExceptions((es) => es.map((e) => (e.id === id ? updated : e)))
          showToast(tr("✓ Exception {{id}} marked resolved", { id }))
        })
        .catch((err) => showToast(`⚠ ${errorMessage(err)}`))
    },
    [showToast, tr]
  )

  // ---- row-level toasts ----
  const onCall = useCallback((t: Trip) => showToast(tr("📞 Calling {{driver}} — {{phone}}", { driver: t.driver, phone: t.phone })), [showToast, tr])
  const onMap = useCallback((t: Trip) => showToast(tr("🗺 Locating {{vehicle}} on live map…", { vehicle: t.vehicle })), [showToast, tr])
  const onNotifyClient = useCallback((e: TripException) => showToast(tr("✉ Compose ETA update to {{client}}…", { client: e.client })), [showToast, tr])
  const onReassign = useCallback((e: TripException) => showToast(tr("↦ Finding replacement vehicle for {{tripId}}…", { tripId: e.tripId })), [showToast, tr])
  const onViewTrip = useCallback((e: TripException) => {
    setTab("active")
    setDrawerTripId(e.tripId)
  }, [])

  return {
    toast,
    showToast,

    tab,
    setTab,

    // active trips
    trips,
    loading,
    error,
    activeCount: activeTrips.length,
    onTimeCount,
    delayedCount,
    completedToday,
    shownTrips,
    search,
    setSearch,
    fMilestone,
    setFMilestone,
    fPunct,
    setFPunct,
    fType,
    setFType,

    // exceptions
    exceptions,
    excLoading,
    excError,
    openExcCount,
    eType,
    setEType,
    eSeverity,
    setESeverity,
    eStatus,
    setEStatus,
    visibleOpen,
    visibleResolved,
    noOpenExc,
    hasResolvedSection,
    resolveException,
    onNotifyClient,
    onReassign,
    onViewTrip,

    // header
    lastUpdated,
    refreshing,
    onRefresh,

    // drawer
    drawerTrip,
    onRowClick,
    closeDrawer,

    // update modal
    updateModal,
    openUpdate,
    closeUpdateModal,
    setUpdateTarget,
    setUpdateTimestamp,
    setUpdateNote,
    setUpdateRecipient,
    toggleUpdatePod,
    saveUpdate,

    // flag modal
    flagModal,
    openFlag,
    closeFlagModal,
    setFlagType,
    setFlagSeverity,
    setFlagDesc,
    createException,

    onCall,
    onMap,
  }
}

export type UseTripTracking = ReturnType<typeof useTripTracking>
