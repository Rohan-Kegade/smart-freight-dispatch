import { useCallback, useEffect, useState } from "react"
import { useToast } from "@/hooks/useToast"
import { useAuth } from "@/context/AuthContext"
import { errorMessage } from "@/services/apiClient"
import { login as loginRequest, changePassword as changePasswordRequest, updateMyProfile } from "@/services/authService"
import {
  advanceTripMilestone,
  getMyDocuments,
  getMyNotifications,
  getMyProfile,
  getMyTrips,
  groupTripsByDay,
  markAllNotificationsRead,
  markNotificationRead,
  nextTripOf,
  setAvailability,
  submitDeliveryProof,
  submitIssueReport,
  updateMyDriverProfile,
  uploadMyDocument,
  type DriverPortalProfile,
  type DriverTrip,
} from "@/services/driverPortalService"
import type { ActiveTrip, IssueTypeKey, PortalDocument, PortalNotification, PortalScreen, PortalTab, TripDetail, TripStage } from "@/types/driver-portal"

const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })

const STAGES: TripStage[] = ["pickup", "transit", "drop", "delivered"]

const STAGE_LABEL: Record<TripStage, string> = {
  pickup: "Assigned",
  transit: "In-Transit",
  drop: "Arrived at Drop",
  delivered: "Delivered",
}

// No entry for "delivered" — that transition goes through the delivery-proof sheet, not this map.
const NEXT_ACTION: Partial<Record<TripStage, string>> = {
  pickup: "Depart Pickup",
  transit: "Mark Arrived at Drop",
  drop: "Mark Delivered",
}

const ISSUE_TYPE_DEFS: { key: IssueTypeKey; label: string }[] = [
  { key: "breakdown", label: "Breakdown" },
  { key: "delay", label: "Delay" },
  { key: "accident", label: "Accident" },
  { key: "cargo", label: "Cargo issue" },
  { key: "other", label: "Other" },
]

const EMPTY_ACTIVE_TRIP: ActiveTrip = { id: "", client: "", cargo: "", vehicle: "", origin: "", dest: "", pickupTime: "", dropTime: "" }

// Same convention as useMyProfileTab.ts's avatar upload — no dedicated upload infra exists,
// so photos travel as base64 data URLs capped at 5MB (matches the backend's express.json limit).
const MAX_PHOTO_BYTES = 5 * 1024 * 1024

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error as Error)
    reader.readAsDataURL(file)
  })
}

export function useDriverPortal() {
  const { toast, showToast } = useToast()
  const { user, isAuthenticated, loading: authLoading, logout, setSession, updateUser, requestPasswordReset } = useAuth()

  const isDriverSession = isAuthenticated && !!user?.driverId
  const screen: PortalScreen = isDriverSession ? "app" : "login"

  const [tab, setTab] = useState<PortalTab>("home")
  const [loginId, setLoginId] = useState("")
  const [loginPw, setLoginPw] = useState("")
  const [loginError, setLoginError] = useState("")
  const [loginSubmitting, setLoginSubmitting] = useState(false)
  const [loginShowPassword, setLoginShowPassword] = useState(false)
  const toggleLoginShowPassword = useCallback(() => setLoginShowPassword((v) => !v), [])

  const onLogin = useCallback(async () => {
    if (!loginId.trim() || !loginPw) {
      setLoginError("Enter your phone/email and password")
      return
    }
    setLoginError("")
    setLoginSubmitting(true)
    try {
      const result = await loginRequest(loginId, loginPw)
      if (!result.user.driverId) {
        setLoginError("This account isn't a driver account")
        return
      }
      setSession(result)
      setLoginPw("")
    } catch (err) {
      setLoginError(errorMessage(err))
    } finally {
      setLoginSubmitting(false)
    }
  }, [loginId, loginPw, setSession])

  const onForgot = useCallback(async () => {
    if (!loginId.trim()) {
      showToast("⚠ Enter your email first")
      return
    }
    try {
      const res = await requestPasswordReset(loginId)
      showToast(res.resetUrl ? `▸ Reset link: ${res.resetUrl}` : res.message)
    } catch (err) {
      showToast(errorMessage(err))
    }
  }, [loginId, requestPasswordReset, showToast])

  const onLogout = useCallback(() => {
    logout()
    setLoginPw("")
  }, [logout])

  // --- Fetched data ---
  const [profile, setProfile] = useState<DriverPortalProfile | null>(null)
  const [trips, setTrips] = useState<DriverTrip[]>([])
  const [documents, setDocuments] = useState<PortalDocument[]>([])
  const [notifications, setNotifications] = useState<PortalNotification[]>([])
  const [dataLoading, setDataLoading] = useState(true)

  useEffect(() => {
    if (!isDriverSession) {
      setDataLoading(true)
      return
    }
    let alive = true
    setDataLoading(true)
    Promise.all([getMyProfile(), getMyTrips(), getMyDocuments(), getMyNotifications()])
      .then(([p, t, d, n]) => {
        if (!alive) return
        setProfile(p)
        setTrips(t)
        setDocuments(d)
        setNotifications(n)
      })
      .catch((err) => {
        if (alive) showToast(errorMessage(err))
      })
      .finally(() => {
        if (alive) setDataLoading(false)
      })
    return () => {
      alive = false
    }
  }, [isDriverSession, showToast])

  useEffect(() => {
    if (profile) {
      setEditPhone(profile.phone)
      setEditEmergency(profile.emergency)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile])

  const available = profile ? profile.status === "idle" || profile.status === "onduty" : true
  const upcoming = trips.filter((t) => t.milestone !== "delivered")
  const activeDriverTrip = upcoming[0]
  const hasActiveTrip = available && !!activeDriverTrip
  const stage: TripStage = activeDriverTrip?.milestone ?? "pickup"
  const stageIdx = STAGES.indexOf(stage)
  const activeTrip = activeDriverTrip?.activeTrip ?? EMPTY_ACTIVE_TRIP
  const nextDriverTrip = hasActiveTrip ? upcoming[1] : upcoming[0]
  const nextTrip = nextTripOf(nextDriverTrip)
  const scheduleGroups = groupTripsByDay(upcoming)
  // Most-recently-delivered first — groupTripsByDay just buckets in array order, so the sort
  // has to happen before grouping to get newest-day-group-first out the other end.
  const past = [...trips].filter((t) => t.milestone === "delivered").sort((a, b) => b.plannedEtaIso.localeCompare(a.plannedEtaIso))
  const historyGroups = groupTripsByDay(past)
  const unreadCount = notifications.filter((n) => n.unread).length

  const toggleAvail = useCallback(async () => {
    if (!profile) return
    const nextStatus = available ? "onleave" : "idle"
    try {
      const updated = await setAvailability(nextStatus)
      setProfile(updated)
      showToast(nextStatus === "idle" ? "✓ You are now Available" : "🌙 Set to On Leave")
    } catch (err) {
      showToast(errorMessage(err))
    }
  }, [profile, available, showToast])

  const onCallDispatch = useCallback(() => showToast("📞 Calling dispatcher…"), [showToast])

  // --- Deliver sheet ---
  const [deliverOpen, setDeliverOpen] = useState(false)
  const [deliverStage, setDeliverStage] = useState<"form" | "success">("form")
  const [deliverPhotoUrl, setDeliverPhotoUrl] = useState<string | null>(null)
  const [recipient, setRecipient] = useState("")
  const [deliverNotes, setDeliverNotes] = useState("")

  const openDeliver = useCallback(() => {
    setDeliverStage("form")
    setDeliverPhotoUrl(null)
    setRecipient("")
    setDeliverNotes("")
    setDeliverOpen(true)
  }, [])
  const closeDeliver = useCallback(() => setDeliverOpen(false), [])

  const onCapturePhoto = useCallback(
    async (file: File) => {
      if (file.size > MAX_PHOTO_BYTES) {
        showToast("⚠ Photo must be under 5MB")
        return
      }
      setDeliverPhotoUrl(await readFileAsDataUrl(file))
    },
    [showToast]
  )

  const onConfirmDeliver = useCallback(async () => {
    if (!activeDriverTrip) return
    if (!recipient.trim()) {
      showToast("⚠ Enter recipient name")
      return
    }
    if (!deliverPhotoUrl) {
      showToast("⚠ Capture proof of delivery photo")
      return
    }
    try {
      const updated = await submitDeliveryProof(activeDriverTrip.id, {
        recipientName: recipient.trim(),
        notes: deliverNotes || undefined,
        photoUrl: deliverPhotoUrl,
      })
      setTrips((ts) => ts.map((t) => (t.id === updated.id ? updated : t)))
      setDeliverStage("success")
      setTimeout(() => {
        setDeliverOpen(false)
        setTab("home")
      }, 2400)
    } catch (err) {
      showToast(errorMessage(err))
    }
  }, [activeDriverTrip, recipient, deliverPhotoUrl, deliverNotes, showToast])

  // --- Advance stage ---
  const advanceStage = useCallback(async () => {
    if (!activeDriverTrip) return
    if (stage === "drop") {
      openDeliver()
      return
    }
    try {
      const updated = await advanceTripMilestone(activeDriverTrip.id)
      setTrips((ts) => ts.map((t) => (t.id === updated.id ? updated : t)))
      showToast(`✓ ${STAGE_LABEL[updated.milestone]}`)
    } catch (err) {
      showToast(errorMessage(err))
    }
  }, [activeDriverTrip, stage, openDeliver, showToast])

  // --- Issue sheet ---
  const [issueOpen, setIssueOpen] = useState(false)
  const [issueStage, setIssueStage] = useState<"form" | "success">("form")
  const [issueType, setIssueType] = useState<IssueTypeKey>("delay")
  const [issueDesc, setIssueDesc] = useState("")
  const [issuePhotoUrl, setIssuePhotoUrl] = useState<string | null>(null)

  const openIssue = useCallback(() => {
    setIssueStage("form")
    setIssueType("delay")
    setIssueDesc("")
    setIssuePhotoUrl(null)
    setIssueOpen(true)
  }, [])
  const closeIssue = useCallback(() => setIssueOpen(false), [])

  const onAttachPhoto = useCallback(
    async (file: File) => {
      if (file.size > MAX_PHOTO_BYTES) {
        showToast("⚠ Photo must be under 5MB")
        return
      }
      setIssuePhotoUrl(await readFileAsDataUrl(file))
    },
    [showToast]
  )

  const onSubmitIssue = useCallback(async () => {
    if (!activeDriverTrip) return
    if (!issueDesc.trim()) {
      showToast("⚠ Add a short description")
      return
    }
    try {
      await submitIssueReport(activeDriverTrip.id, { type: issueType, description: issueDesc.trim(), photoUrl: issuePhotoUrl ?? undefined })
      setIssueStage("success")
    } catch (err) {
      showToast(errorMessage(err))
    }
  }, [activeDriverTrip, issueDesc, issueType, issuePhotoUrl, showToast])

  // --- Trip detail sheet ---
  const [detail, setDetail] = useState<TripDetail | null>(null)
  const openTripDetail = useCallback((d: TripDetail) => setDetail(d), [])
  const closeDetail = useCallback(() => setDetail(null), [])
  const onOpenNext = useCallback(() => {
    if (nextDriverTrip) setDetail(nextDriverTrip.detail)
  }, [nextDriverTrip])

  // --- Notifications ---
  const markAllRead = useCallback(async () => {
    setNotifications((ns) => ns.map((n) => ({ ...n, unread: false })))
    try {
      await markAllNotificationsRead()
    } catch (err) {
      showToast(errorMessage(err))
    }
  }, [showToast])

  const onNotificationClick = useCallback(
    async (id: string) => {
      setNotifications((ns) => ns.map((n) => (n.id === id ? { ...n, unread: false } : n)))
      try {
        await markNotificationRead(id)
      } catch (err) {
        showToast(errorMessage(err))
      }
    },
    [showToast]
  )

  // --- Profile ---
  const [editPhone, setEditPhone] = useState("")
  const [editEmergency, setEditEmergency] = useState("")

  const onSaveProfile = useCallback(async () => {
    try {
      const updated = await updateMyDriverProfile({ phone: editPhone, emergency: editEmergency })
      setProfile(updated)
      showToast("✓ Profile changes saved")
    } catch (err) {
      showToast(errorMessage(err))
    }
  }, [editPhone, editEmergency, showToast])

  const onEditPhoto = useCallback(
    async (file: File) => {
      if (file.size > MAX_PHOTO_BYTES) {
        showToast("⚠ Photo must be under 5MB")
        return
      }
      try {
        const avatarUrl = await readFileAsDataUrl(file)
        const { user: updatedUser } = await updateMyProfile({ avatarUrl })
        updateUser(updatedUser)
        setProfile((p) => (p ? { ...p, avatarUrl } : p))
        showToast("✓ Photo updated")
      } catch (err) {
        showToast(errorMessage(err))
      }
    },
    [showToast, updateUser]
  )

  const onUploadDocument = useCallback(
    async (name: string, file: File) => {
      if (file.size > MAX_PHOTO_BYTES) {
        showToast("⚠ File must be under 5MB")
        return
      }
      try {
        const dataUrl = await readFileAsDataUrl(file)
        const updated = await uploadMyDocument(name, dataUrl)
        setDocuments((docs) => {
          const idx = docs.findIndex((d) => d.name === updated.name)
          if (idx === -1) return [...docs, updated]
          const next = [...docs]
          next[idx] = updated
          return next
        })
        showToast(`✓ ${name} submitted for review`)
      } catch (err) {
        showToast(errorMessage(err))
      }
    },
    [showToast]
  )

  // --- Change password sheet ---
  const [changePwOpen, setChangePwOpen] = useState(false)
  const [currentPw, setCurrentPw] = useState("")
  const [newPw, setNewPw] = useState("")
  const [changingPw, setChangingPw] = useState(false)

  const openChangePw = useCallback(() => setChangePwOpen(true), [])
  const closeChangePw = useCallback(() => {
    setChangePwOpen(false)
    setCurrentPw("")
    setNewPw("")
  }, [])

  const submitChangePw = useCallback(async () => {
    if (!currentPw) {
      showToast("⚠ Enter your current password")
      return
    }
    if (newPw.length < 8) {
      showToast("⚠ New password must be at least 8 characters")
      return
    }
    setChangingPw(true)
    try {
      await changePasswordRequest(currentPw, newPw)
      showToast("✓ Password updated")
      closeChangePw()
    } catch (err) {
      showToast(errorMessage(err))
    } finally {
      setChangingPw(false)
    }
  }, [currentPw, newPw, showToast, closeChangePw])

  return {
    toast,
    showToast,

    screen,
    authLoading,
    loading: dataLoading,
    tab,
    setTab,
    available,
    stage,
    stageIdx,
    hasActiveTrip,
    today,
    unreadCount,

    loginId,
    setLoginId,
    loginPw,
    setLoginPw,
    loginError,
    loginSubmitting,
    loginShowPassword,
    toggleLoginShowPassword,
    onLogin,
    onForgot,
    onLogout,

    toggleAvail,
    onCallDispatch,
    advanceStage,

    activeTrip,
    nextTrip,
    scheduleGroups,
    historyGroups,
    notifications,
    driverProfile: profile?.display ?? { name: "", initials: "", phone: "", license: "", licenseClass: "", certs: [] },
    documents,
    issueTypeDefs: ISSUE_TYPE_DEFS,
    STAGES,
    STAGE_LABEL,
    NEXT_ACTION,

    deliverOpen,
    deliverStage,
    photoCaptured: deliverPhotoUrl !== null,
    recipient,
    setRecipient,
    deliverNotes,
    setDeliverNotes,
    closeDeliver,
    onCapturePhoto,
    onConfirmDeliver,

    issueOpen,
    issueStage,
    issueType,
    setIssueType,
    issueDesc,
    setIssueDesc,
    attached: issuePhotoUrl !== null,
    openIssue,
    closeIssue,
    onAttachPhoto,
    onSubmitIssue,

    detail,
    openTripDetail,
    onOpenNext,
    closeDetail,

    markAllRead,
    onNotificationClick,

    editPhone,
    setEditPhone,
    editEmergency,
    setEditEmergency,
    onEditPhoto,
    onChangePw: openChangePw,
    onSaveProfile,
    onUploadDocument,

    changePwOpen,
    currentPw,
    setCurrentPw,
    newPw,
    setNewPw,
    changingPw,
    closeChangePw,
    submitChangePw,
  }
}

export type UseDriverPortal = ReturnType<typeof useDriverPortal>
