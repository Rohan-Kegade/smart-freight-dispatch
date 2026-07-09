import { useCallback, useState } from "react"
import { useToast } from "@/hooks/useToast"
import {
  NEXT_ACTION,
  STAGES,
  STAGE_LABEL,
  documents,
  driverProfile,
  initialActiveTrip,
  initialNotifications,
  issueTypeDefs,
  nextTrip,
  scheduleGroups,
} from "@/lib/mock-data/driver-portal"
import type { IssueTypeKey, PortalScreen, PortalTab, TripDetail, TripStage } from "@/types/driver-portal"

const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })

export function useDriverPortal() {
  const { toast, showToast } = useToast()

  const [screen, setScreen] = useState<PortalScreen>("login")
  const [tab, setTab] = useState<PortalTab>("home")
  const [available, setAvailable] = useState(true)
  const [stage, setStage] = useState<TripStage>("transit")

  const [loginId, setLoginId] = useState("")
  const [loginPw, setLoginPw] = useState("")

  const [deliverOpen, setDeliverOpen] = useState(false)
  const [deliverStage, setDeliverStage] = useState<"form" | "success">("form")
  const [photoCaptured, setPhotoCaptured] = useState(false)
  const [recipient, setRecipient] = useState("")
  const [deliverNotes, setDeliverNotes] = useState("")

  const [issueOpen, setIssueOpen] = useState(false)
  const [issueStage, setIssueStage] = useState<"form" | "success">("form")
  const [issueType, setIssueType] = useState<IssueTypeKey>("delay")
  const [issueDesc, setIssueDesc] = useState("")
  const [attached, setAttached] = useState(false)

  const [detail, setDetail] = useState<TripDetail | null>(null)

  const [notifications, setNotifications] = useState(initialNotifications)

  const [editPhone, setEditPhone] = useState(driverProfile.phone)
  const [editEmergency, setEditEmergency] = useState("Sunita Kale · +91 98••• ••441")

  const onLogin = useCallback(() => {
    setScreen("app")
    setTab("home")
  }, [])
  const onForgot = useCallback(() => showToast("▸ Password reset link sent"), [showToast])
  const onLogout = useCallback(() => {
    setScreen("login")
    setLoginPw("")
  }, [])

  const toggleAvail = useCallback(() => {
    setAvailable((v) => {
      const next = !v
      showToast(next ? "✓ You are now Available" : "🌙 Set to On Leave")
      return next
    })
  }, [showToast])

  const onCallDispatch = useCallback(() => showToast("📞 Calling dispatcher — +91 20 4890 1200"), [showToast])

  const openDeliver = useCallback(() => {
    setDeliverStage("form")
    setPhotoCaptured(false)
    setRecipient("")
    setDeliverNotes("")
    setDeliverOpen(true)
  }, [])
  const closeDeliver = useCallback(() => setDeliverOpen(false), [])
  const onCapturePhoto = useCallback(() => setPhotoCaptured(true), [])
  const onConfirmDeliver = useCallback(() => {
    if (!recipient.trim()) {
      showToast("⚠ Enter recipient name")
      return
    }
    if (!photoCaptured) {
      showToast("⚠ Capture proof of delivery photo")
      return
    }
    setDeliverStage("success")
    setStage("delivered")
    setTimeout(() => {
      setDeliverOpen(false)
      setTab("home")
    }, 2400)
  }, [recipient, photoCaptured, showToast])

  const advanceStage = useCallback(() => {
    if (stage === "arrived") {
      openDeliver()
      return
    }
    const idx = STAGES.indexOf(stage)
    const next = STAGES[Math.min(idx + 1, STAGES.length - 1)]
    setStage(next)
    showToast(`✓ ${STAGE_LABEL[next]}`)
  }, [stage, openDeliver, showToast])

  const openIssue = useCallback(() => {
    setIssueStage("form")
    setIssueType("delay")
    setIssueDesc("")
    setAttached(false)
    setIssueOpen(true)
  }, [])
  const closeIssue = useCallback(() => setIssueOpen(false), [])
  const onAttachPhoto = useCallback(() => setAttached((v) => !v), [])
  const onSubmitIssue = useCallback(() => {
    if (!issueDesc.trim()) {
      showToast("⚠ Add a short description")
      return
    }
    setIssueStage("success")
  }, [issueDesc, showToast])

  const openTripDetail = useCallback((d: TripDetail) => setDetail(d), [])
  const closeDetail = useCallback(() => setDetail(null), [])
  const onOpenNext = useCallback(() => {
    setDetail({
      when: nextTrip.when,
      id: nextTrip.id,
      origin: nextTrip.origin,
      dest: nextTrip.dest,
      pickupTime: nextTrip.pickupTime,
      dropTime: nextTrip.dropTime,
      client: nextTrip.client,
      cargo: nextTrip.cargo,
      vehicle: nextTrip.vehicle,
    })
  }, [])

  const markAllRead = useCallback(() => {
    setNotifications((ns) => ns.map((n) => ({ ...n, unread: false })))
  }, [])
  const onNotificationClick = useCallback((id: string) => {
    setNotifications((ns) => ns.map((n) => (n.id === id ? { ...n, unread: false } : n)))
  }, [])

  const onEditPhoto = useCallback(() => showToast("📷 Choose a new profile photo"), [showToast])
  const onChangePw = useCallback(() => showToast("▸ Opening change-password…"), [showToast])
  const onSaveProfile = useCallback(() => showToast("✓ Profile changes saved"), [showToast])
  const onUploadDocument = useCallback(() => showToast("📤 License renewal submitted for review"), [showToast])

  const stageIdx = STAGES.indexOf(stage)
  const hasActiveTrip = available && stage !== "delivered"
  const unreadCount = notifications.filter((n) => n.unread).length

  return {
    toast,
    showToast,

    screen,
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
    onLogin,
    onForgot,
    onLogout,

    toggleAvail,
    onCallDispatch,
    advanceStage,

    activeTrip: initialActiveTrip,
    nextTrip,
    scheduleGroups,
    notifications,
    driverProfile,
    documents,
    issueTypeDefs,
    STAGES,
    STAGE_LABEL,
    NEXT_ACTION,

    deliverOpen,
    deliverStage,
    photoCaptured,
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
    attached,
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
    onChangePw,
    onSaveProfile,
    onUploadDocument,
  }
}

export type UseDriverPortal = ReturnType<typeof useDriverPortal>
