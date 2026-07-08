import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { blankRequestForm, mockParse, mockTranscript } from "@/lib/transport-request-utils"
import { getClientRate, getClients } from "@/services/clientService"
import { clientTypeMeta } from "@/lib/client-utils"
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
  const [mode, setMode] = useState<RequestMode>("ai")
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

  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const undoSnapshot = useRef<RequestForm | null>(null)

  useEffect(() => {
    let alive = true
    getClients().then((cs) => {
      if (alive) setClients(cs)
    })
    return () => {
      alive = false
    }
  }, [])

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
  }, [])

  const onParse = useCallback(() => {
    if (!aiText.trim()) {
      showToast("⚠ Enter or dictate the request first")
      return
    }
    setParsing(true)
    const t = setTimeout(() => {
      const m = mockParse()
      setParsing(false)
      setParsed(true)
      setForm(m.form)
      setAi(m.ai)
      setVerify(m.verify)
      setShowOriginal(false)
      showToast("✨ Parsed — please review the highlighted fields")
    }, 1600)
    timers.current.push(t)
  }, [aiText, showToast])

  const onMic = useCallback(() => {
    const finish = () => {
      const t2 = setTimeout(() => {
        setMic("idle")
        setAiTextState(mockTranscript)
      }, 1100)
      timers.current.push(t2)
      setMic("transcribing")
    }
    setMic((current) => {
      if (current === "idle") {
        const t = setTimeout(finish, 2400)
        timers.current.push(t)
        return "recording"
      }
      if (current === "recording") {
        finish()
        return current
      }
      return current
    })
  }, [])

  const toggleOriginal = useCallback(() => setShowOriginal((v) => !v), [])

  const onClientFocus = useCallback(() => setClientFocus(true), [])
  const onClientBlur = useCallback(() => {
    const t = setTimeout(() => setClientFocus(false), 150)
    timers.current.push(t)
  }, [])

  const clientMatches = useMemo(() => {
    const q = form.clientName.toLowerCase()
    if (!q) return []
    return clients
      .filter((c) => c.companyName.toLowerCase().includes(q) && c.companyName.toLowerCase() !== q)
      .slice(0, 4)
      .map((c) => ({ id: c.id, name: c.companyName, sub: `${clientTypeMeta[c.clientType].label} · ${c.primaryContact.name}` }))
  }, [clients, form.clientName])
  // Keep the dropdown open even with zero matches so "Add new client" stays reachable
  // for a genuinely new company name — that's the exact case it exists to handle.
  const showClientDrop = clientFocus && form.clientName.length > 0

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
      showToast(`＋ New client "${client.companyName}" added to Client Master`)
    },
    [setField, showToast]
  )

  // Auto-fill the budget from the client's contracted rate card once both the client
  // and a preferred vehicle type are known — but never clobber a value the user typed.
  useEffect(() => {
    if (!selectedClient || selectedClient.clientType !== "contracted") return
    if (!form.prefVehicle || form.budget) return
    const rate = getClientRate(selectedClient.id, form.prefVehicle as VehicleType)
    if (rate !== null) {
      setField("budget", String(rate))
      showToast(`💰 Rate auto-filled from ${selectedClient.companyName}'s contract`)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClient, form.prefVehicle])

  const reqId = savedCount + 4820

  const onSaveDraft = useCallback(() => {
    showToast(`📝 Draft saved — request #${reqId} kept as draft`)
  }, [reqId, showToast])

  const onSaveLater = useCallback(() => {
    const id = reqId
    undoSnapshot.current = form
    setSavedCount((c) => c + 1)
    clearForm()
    showToast(`Request #${id} saved as Pending Match. Ready for next request.`, "Undo")
  }, [reqId, form, clearForm, showToast])

  const onSaveMatch = useCallback(() => {
    const id = reqId
    setSavedCount((c) => c + 1)
    showToast(`Request #${id} saved — redirecting to matching…`, "Cancel")
  }, [reqId, showToast])

  const onViewAll = useCallback(() => showToast("▸ Opening Requests list…"), [showToast])

  const onToastAction = useCallback(() => {
    if (toastAction === "Undo" && undoSnapshot.current) {
      setForm(undoSnapshot.current)
      setSavedCount((c) => Math.max(0, c - 1))
      setMode("manual")
      setToast("")
      setToastAction("")
      showToast("↩ Request restored")
    } else if (toastAction === "Cancel") {
      showToast("✖ Redirect cancelled")
    } else {
      showToast("▸ Opening…")
    }
  }, [toastAction, showToast])

  const filledCount = Object.keys(ai).length
  const verifyCount = Object.keys(verify).length
  const showAiCard = mode === "ai"
  const showShimmer = mode === "ai" && parsing
  const showParsedBanner = mode === "ai" && parsed
  const showForm = mode === "manual" || (mode === "ai" && parsed)

  return {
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
    showClientDrop,
    selectedClient,
    onPickClient,
    onAddClient,
    quickAddOpen,
    closeQuickAdd,
    onQuickAddCreated,

    savedCount,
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
