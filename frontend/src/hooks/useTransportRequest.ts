import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { blankRequestForm, validateRequestForm } from "@/lib/transport-request-utils"
import { getClientById, getClientRate, getClients } from "@/services/clientService"
import { clientTypeMeta } from "@/lib/client-utils"
import {
  createRequest,
  deleteRequest,
  getRequest,
  mapFormToRequestPayload,
  mapRequestDetailToForm,
  parseRequestText,
  transcribeAudio,
  updateRequest,
} from "@/services/requestService"
import { errorMessage } from "@/services/apiClient"
import type { Client } from "@/types/client"
import type { VehicleType } from "@/types/vehicle"
import type {
  DeliveryMode,
  FieldFlags,
  MicState,
  Priority,
  RequestForm,
  RequestFrequency,
  RequestMode,
  VolumeUnit,
  WeightUnit,
} from "@/types/transport-request"

export function useTransportRequest() {
  const navigate = useNavigate()
  const { id: editId } = useParams<{ id: string }>()
  const isEditing = !!editId
  const { t } = useTranslation("requests")
  const [initializing, setInitializing] = useState(isEditing)
  const [mode, setMode] = useState<RequestMode>(isEditing ? "manual" : "ai")
  const [aiText, setAiTextState] = useState("")
  const [mic, setMic] = useState<MicState>("idle")
  const [parsing, setParsing] = useState(false)
  const [parsed, setParsed] = useState(false)
  const [showOriginal, setShowOriginal] = useState(false)
  const [form, setForm] = useState<RequestForm>(blankRequestForm)
  const [ai, setAi] = useState<FieldFlags>({})
  const [verify, setVerify] = useState<FieldFlags>({})
  const [clientFocus, setClientFocus] = useState(false)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [savedCount, setSavedCount] = useState(0)
  const [toast, setToast] = useState("")
  const [toastAction, setToastAction] = useState("")

  const [clients, setClients] = useState<Client[]>([])
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [attempted, setAttempted] = useState(false)

  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const undoSnapshot = useRef<{ form: RequestForm; savedId: string } | null>(null)
  // Tracks the backend row for the request currently being edited on this page — first save
  // POSTs, subsequent saves on the same in-progress form PUT instead of creating duplicates.
  // Pre-seeded from the route param on the Edit page, so every save there PUTs from the start.
  const savedRequestId = useRef<string | null>(editId ?? null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let alive = true
    getClients().then((cs) => {
      if (alive) setClients(cs)
    })
    return () => {
      alive = false
    }
  }, [])

  // Edit mode: load the existing request and its client, then populate the form. Only
  // draft/pending requests are editable (mirrors the backend's PUT guard) — anything else
  // already has a live Trip against it, so bounce back to the list instead.
  useEffect(() => {
    if (!editId) return
    let alive = true
    ;(async () => {
      try {
        const detail = await getRequest(editId)
        if (!alive) return
        if (detail.status !== "draft" && detail.status !== "pending") {
          showToast(t("⚠ Only draft or pending requests can be edited"))
          navigate("/requests")
          return
        }
        const client = await getClientById(detail.clientId)
        if (!alive) return
        setForm(mapRequestDetailToForm(detail))
        setSelectedClient(client)
        setParsed(true)
      } catch (err) {
        if (!alive) return
        showToast(`⚠ ${errorMessage(err)}`)
        navigate("/requests")
      } finally {
        if (alive) setInitializing(false)
      }
    })()
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId])

  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout)
      if (toastTimer.current) clearTimeout(toastTimer.current)
    }
  }, [])

  const showToast = useCallback((message: string, action?: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast(message)
    setToastAction(action || "")
    toastTimer.current = setTimeout(() => {
      setToast("")
      setToastAction("")
    }, 4200)
  }, [])

  const setField = useCallback(<K extends keyof RequestForm>(key: K, value: RequestForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setAi((a) => {
      if (!a[key]) return a
      const next = { ...a }
      delete next[key]
      return next
    })
    setVerify((v) => {
      if (!v[key]) return v
      const next = { ...v }
      delete next[key]
      return next
    })
  }, [])

  const toggleCategory = useCallback((tag: string) => {
    setForm((f) => {
      const has = f.categories.includes(tag)
      return { ...f, categories: has ? f.categories.filter((c) => c !== tag) : [...f.categories, tag] }
    })
    setAi((a) => {
      if (!a.categories) return a
      const next = { ...a }
      delete next.categories
      return next
    })
  }, [])

  const setWeightUnit = useCallback((unit: WeightUnit) => setField("weightUnit", unit), [setField])
  const setVolumeUnit = useCallback((unit: VolumeUnit) => setField("volumeUnit", unit), [setField])
  const setPriority = useCallback((p: Priority) => setField("priority", p), [setField])
  const setDeliveryMode = useCallback((m: DeliveryMode) => setField("deliveryMode", m), [setField])
  const setFrequency = useCallback((f: RequestFrequency) => setField("frequency", f), [setField])
  const toggleAdvanced = useCallback(() => setAdvancedOpen((v) => !v), [])
  const toggleRecurring = useCallback(() => setForm((f) => ({ ...f, recurring: !f.recurring })), [])

  const clearForm = useCallback(() => {
    setForm(blankRequestForm())
    setAi({})
    setVerify({})
    setParsed(false)
    setParsing(false)
    setAiTextState("")
    setShowOriginal(false)
    setAdvancedOpen(false)
    setSelectedClient(null)
    setAttempted(false)
  }, [])

  const onParse = useCallback(async () => {
    if (!aiText.trim()) {
      showToast(t("⚠ Enter or dictate the request first"))
      return
    }
    setParsing(true)
    try {
      const parsed = await parseRequestText(aiText)
      const nextForm = blankRequestForm()
      const ai: FieldFlags = {}
      const verify: FieldFlags = {}

      if (parsed.clientName) {
        nextForm.clientName = parsed.clientName
        ai.clientName = true
      } else {
        verify.clientName = true
      }
      if (parsed.contactPerson) {
        nextForm.contactPerson = parsed.contactPerson
        ai.contactPerson = true
      }
      if (parsed.phone) {
        nextForm.phone = parsed.phone
        ai.phone = true
      }
      if (parsed.cargoDesc) {
        nextForm.cargoDesc = parsed.cargoDesc
        ai.cargoDesc = true
      }
      if (parsed.categories?.length) {
        nextForm.categories = parsed.categories
        ai.categories = true
      }
      if (parsed.weight != null) {
        nextForm.weight = String(parsed.weight)
        ai.weight = true
      }
      if (parsed.weightUnit) nextForm.weightUnit = parsed.weightUnit
      if (parsed.volume != null) {
        nextForm.volume = String(parsed.volume)
      } else {
        verify.volume = true
      }
      if (parsed.volumeUnit) nextForm.volumeUnit = parsed.volumeUnit
      if (parsed.specialNotes) nextForm.specialNotes = parsed.specialNotes
      if (parsed.pickup) {
        nextForm.pickup = parsed.pickup
        ai.pickup = true
      } else {
        verify.pickup = true
      }
      if (parsed.drop) {
        nextForm.drop = parsed.drop
        ai.drop = true
      } else {
        verify.drop = true
      }
      if (parsed.pickupDT) {
        nextForm.pickupDT = parsed.pickupDT
        ai.pickupDT = true
      } else {
        verify.pickupDT = true
      }
      if (parsed.deliveryDT) {
        nextForm.deliveryDT = parsed.deliveryDT
      } else {
        verify.deliveryDT = true
      }
      if (parsed.deliveryMode) nextForm.deliveryMode = parsed.deliveryMode
      if (parsed.deliveryWindow) nextForm.deliveryWindow = parsed.deliveryWindow
      if (parsed.priority) {
        nextForm.priority = parsed.priority
        ai.priority = true
      }
      if (parsed.prefVehicle) {
        nextForm.prefVehicle = parsed.prefVehicle
        ai.prefVehicle = true
      }
      if (parsed.prefDriver) {
        nextForm.prefDriver = parsed.prefDriver
        ai.prefDriver = true
      }
      if (parsed.budget != null) {
        nextForm.budget = String(parsed.budget)
        ai.budget = true
      }

      setParsing(false)
      setParsed(true)
      setForm(nextForm)
      setAi(ai)
      setVerify(verify)
      setShowOriginal(false)
      // These three fields live behind the collapsed "Preferences & Constraints" section — without
      // this, an AI-filled value there is invisible until the user thinks to expand it themselves.
      if (parsed.prefVehicle || parsed.prefDriver || parsed.budget != null) setAdvancedOpen(true)
      showToast(t("✨ Parsed — please review the highlighted fields"))
    } catch (err) {
      setParsing(false)
      showToast(`⚠ ${errorMessage(err)}`)
    }
  }, [aiText, showToast, t])

  const onMic = useCallback(() => {
    if (mic === "recording") {
      mediaRecorderRef.current?.stop()
      return
    }
    if (mic !== "idle") return

    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        audioChunksRef.current = []
        const recorder = new MediaRecorder(stream)
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunksRef.current.push(e.data)
        }
        recorder.onstop = () => {
          stream.getTracks().forEach((track) => track.stop())
          const clip = new Blob(audioChunksRef.current, { type: recorder.mimeType })
          setMic("transcribing")
          transcribeAudio(clip)
            .then((text) => {
              if (text) setAiTextState((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text))
              else showToast(t("⚠ Couldn't make out any speech — try again"))
            })
            .catch((err) => showToast(`⚠ ${errorMessage(err)}`))
            .finally(() => setMic("idle"))
        }
        mediaRecorderRef.current = recorder
        recorder.start()
        setMic("recording")
      })
      .catch(() => showToast(t("⚠ Microphone access denied")))
  }, [mic, showToast, t])

  const toggleOriginal = useCallback(() => setShowOriginal((v) => !v), [])

  const onClientFocus = useCallback(() => setClientFocus(true), [])
  const onClientBlur = useCallback(() => {
    const blurTimer = setTimeout(() => setClientFocus(false), 150)
    timers.current.push(blurTimer)
  }, [])

  const clientMatches = useMemo(() => {
    const q = form.clientName.trim().toLowerCase()
    const pool = q ? clients.filter((c) => c.companyName.toLowerCase().includes(q)) : clients
    return pool.slice(0, 6).map((c) => ({ id: c.id, name: c.companyName, sub: `${clientTypeMeta[c.clientType].label} · ${c.primaryContact.name}` }))
  }, [clients, form.clientName])
  // An exact (case-insensitive) name match means "Add new client" would just create a
  // duplicate — hide it in that case and let the user pick the existing row instead.
  const hasExactClientMatch = useMemo(
    () => clients.some((c) => c.companyName.toLowerCase() === form.clientName.trim().toLowerCase()),
    [clients, form.clientName]
  )
  const showClientDrop = clientFocus

  const onClientNameChange = useCallback(
    (value: string) => {
      setField("clientName", value)
      setSelectedClient(null)
    },
    [setField]
  )

  const onPickClient = useCallback(
    (id: string) => {
      const client = clients.find((c) => c.id === id)
      if (!client) return
      setField("clientName", client.companyName)
      if (client.primaryContact.name) setField("contactPerson", client.primaryContact.name)
      if (client.primaryContact.phone) setField("phone", client.primaryContact.phone)
      setSelectedClient(client)
      setClientFocus(false)
    },
    [clients, setField]
  )

  const onAddClient = useCallback(() => {
    setClientFocus(false)
    setQuickAddOpen(true)
  }, [])
  const closeQuickAdd = useCallback(() => setQuickAddOpen(false), [])
  const onQuickAddCreated = useCallback(
    (client: Client) => {
      setClients((cs) => [client, ...cs])
      setField("clientName", client.companyName)
      if (client.primaryContact.name) setField("contactPerson", client.primaryContact.name)
      if (client.primaryContact.phone) setField("phone", client.primaryContact.phone)
      setSelectedClient(client)
      setQuickAddOpen(false)
      showToast(t('＋ New client "{{name}}" added to Client Master', { name: client.companyName }))
    },
    [setField, showToast, t]
  )

  // Auto-fill the budget from the client's contracted rate card once both the client
  // and a preferred vehicle type are known — but never clobber a value the user typed.
  useEffect(() => {
    if (!selectedClient || selectedClient.clientType !== "contracted") return
    if (!form.prefVehicle || form.budget) return
    const rate = getClientRate(selectedClient.id, form.prefVehicle as VehicleType)
    if (rate !== null) {
      setField("budget", String(rate))
      showToast(t("💰 Rate auto-filled from {{name}}'s contract", { name: selectedClient.companyName }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClient, form.prefVehicle])

  const shortId = (id: string) => `REQ-${id.slice(-6).toUpperCase()}`

  const errors = useMemo(() => validateRequestForm(form), [form])

  /** POSTs on the first save for this in-progress form, PUTs on every save after that —
   *  avoids creating a duplicate row every time the user hits Save Draft again. */
  const persistRequest = useCallback(
    async (status: "draft" | "pending") => {
      setAttempted(true)
      if (!selectedClient || Object.keys(errors).length > 0) {
        showToast(t("⚠ Please fix the highlighted fields"))
        return null
      }
      const payload = mapFormToRequestPayload(form, selectedClient.id, status)
      const saved = savedRequestId.current
        ? await updateRequest(savedRequestId.current, payload)
        : await createRequest(payload)
      savedRequestId.current = saved.id
      return saved
    },
    [form, errors, selectedClient, showToast, t]
  )

  const onSaveDraft = useCallback(async () => {
    setSaving(true)
    try {
      const saved = await persistRequest("draft")
      if (!saved) return
      if (isEditing) {
        showToast(t("📝 Request {{id}} updated and kept as draft", { id: shortId(saved.id) }))
        navigate("/requests")
      } else {
        showToast(t("📝 Draft saved — request {{id}} kept as draft", { id: shortId(saved.id) }))
      }
    } catch (err) {
      showToast(`⚠ ${errorMessage(err)}`)
    } finally {
      setSaving(false)
    }
  }, [persistRequest, isEditing, navigate, showToast, t])

  const onSaveLater = useCallback(async () => {
    setSaving(true)
    try {
      const saved = await persistRequest("pending")
      if (!saved) return
      if (isEditing) {
        showToast(t("Request {{id}} updated", { id: shortId(saved.id) }))
        navigate("/requests")
        return
      }
      undoSnapshot.current = { form, savedId: saved.id }
      savedRequestId.current = null
      setSavedCount((c) => c + 1)
      clearForm()
      showToast(t("Request {{id}} saved as Pending Match. Ready for next request.", { id: shortId(saved.id) }), t("Undo"))
    } catch (err) {
      showToast(`⚠ ${errorMessage(err)}`)
    } finally {
      setSaving(false)
    }
  }, [persistRequest, isEditing, navigate, form, clearForm, showToast, t])

  const onSaveMatch = useCallback(async () => {
    setSaving(true)
    try {
      const saved = await persistRequest("pending")
      if (!saved) return
      showToast(t("Request {{id}} saved — redirecting to matching…", { id: shortId(saved.id) }))
      navigate(`/match/${saved.id}`)
    } catch (err) {
      showToast(`⚠ ${errorMessage(err)}`)
    } finally {
      setSaving(false)
    }
  }, [persistRequest, showToast, navigate, t])

  const onViewAll = useCallback(() => navigate("/requests"), [navigate])

  const onToastAction = useCallback(() => {
    if (toastAction === t("Undo") && undoSnapshot.current) {
      const { form: restoredForm, savedId } = undoSnapshot.current
      setForm(restoredForm)
      setSavedCount((c) => Math.max(0, c - 1))
      setMode("manual")
      setToast("")
      setToastAction("")
      deleteRequest(savedId).catch(() => undefined)
      showToast(t("↩ Request restored"))
    } else if (toastAction === "Cancel") {
      showToast(t("✖ Redirect cancelled"))
    } else {
      showToast(t("▸ Opening…"))
    }
  }, [toastAction, showToast, t])

  const filledCount = Object.keys(ai).length
  const verifyCount = Object.keys(verify).length
  const showAiCard = mode === "ai"
  const showShimmer = mode === "ai" && parsing
  const showParsedBanner = mode === "ai" && parsed
  const showForm = mode === "manual" || (mode === "ai" && parsed)

  return {
    isEditing,
    initializing,
    mode,
    setMode,
    aiText,
    setAiText: setAiTextState,
    mic,
    onMic,
    parsing,
    parsed,
    onParse,
    showOriginal,
    toggleOriginal,
    showAiCard,
    showShimmer,
    showParsedBanner,
    showForm,
    filledCount,
    verifyCount,

    form,
    ai,
    verify,
    errors,
    attempted,
    setField,
    toggleCategory,
    setWeightUnit,
    setVolumeUnit,
    setPriority,
    setDeliveryMode,
    setFrequency,
    advancedOpen,
    toggleAdvanced,
    toggleRecurring,

    clientFocus,
    onClientFocus,
    onClientBlur,
    onClientNameChange,
    clientMatches,
    hasExactClientMatch,
    showClientDrop,
    selectedClient,
    onPickClient,
    onAddClient,
    quickAddOpen,
    closeQuickAdd,
    onQuickAddCreated,

    savedCount,
    saving,
    toast,
    toastAction,
    onToastAction,
    showToast,
    onSaveDraft,
    onSaveLater,
    onSaveMatch,
    onViewAll,
  }
}

export type UseTransportRequest = ReturnType<typeof useTransportRequest>
