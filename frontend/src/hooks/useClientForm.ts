import { useCallback, useMemo, useState } from "react"
import { createClient, updateClient } from "@/services/clientService"
import { blankClientForm, blankContact, blankRateCardEntry, clientToForm, formToClientPayload, validateClientForm } from "@/lib/client-utils"
import type { Client, ClientContact, ClientForm, RateCardEntry } from "@/types/client"

export function useClientForm(initial?: Client) {
  const [form, setForm] = useState<ClientForm>(() => (initial ? clientToForm(initial) : blankClientForm()))
  const [submitting, setSubmitting] = useState(false)

  const resetForm = useCallback((next?: Client) => setForm(next ? clientToForm(next) : blankClientForm()), [])

  const setFormField = useCallback(<K extends keyof ClientForm>(key: K, value: ClientForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
  }, [])

  const setPrimaryContactField = useCallback(<K extends keyof ClientContact>(key: K, value: ClientContact[K]) => {
    setForm((f) => ({ ...f, primaryContact: { ...f.primaryContact, [key]: value } }))
  }, [])

  const addContact = useCallback(() => {
    setForm((f) => ({ ...f, additionalContacts: [...f.additionalContacts, blankContact()] }))
  }, [])
  const updateContact = useCallback(<K extends keyof ClientContact>(index: number, key: K, value: ClientContact[K]) => {
    setForm((f) => ({ ...f, additionalContacts: f.additionalContacts.map((c, i) => (i === index ? { ...c, [key]: value } : c)) }))
  }, [])
  const removeContact = useCallback((index: number) => {
    setForm((f) => ({ ...f, additionalContacts: f.additionalContacts.filter((_, i) => i !== index) }))
  }, [])

  const addRateRow = useCallback(() => {
    setForm((f) => ({ ...f, rateCard: [...f.rateCard, blankRateCardEntry()] }))
  }, [])
  const updateRateRow = useCallback(<K extends keyof RateCardEntry>(id: string, key: K, value: RateCardEntry[K]) => {
    setForm((f) => ({ ...f, rateCard: f.rateCard.map((r) => (r.id === id ? { ...r, [key]: value } : r)) }))
  }, [])
  const removeRateRow = useCallback((id: string) => {
    setForm((f) => ({ ...f, rateCard: f.rateCard.filter((r) => r.id !== id) }))
  }, [])

  const togglePreferredVehicle = useCallback((type: ClientForm["preferredVehicleTypes"][number]) => {
    setForm((f) => {
      const has = f.preferredVehicleTypes.includes(type)
      return { ...f, preferredVehicleTypes: has ? f.preferredVehicleTypes.filter((t) => t !== type) : [...f.preferredVehicleTypes, type] }
    })
  }, [])

  const errors = useMemo(() => validateClientForm(form), [form])
  const isValid = Object.keys(errors).length === 0

  const submit = useCallback(async (): Promise<Client | null> => {
    const errs = validateClientForm(form)
    if (Object.keys(errs).length > 0) return null
    setSubmitting(true)
    try {
      const payload = formToClientPayload(form)
      const saved = form.id ? await updateClient(form.id, payload) : await createClient(payload)
      return saved
    } finally {
      setSubmitting(false)
    }
  }, [form])

  return {
    form,
    setForm,
    resetForm,
    errors,
    isValid,
    submitting,
    setFormField,
    setPrimaryContactField,
    addContact,
    updateContact,
    removeContact,
    addRateRow,
    updateRateRow,
    removeRateRow,
    togglePreferredVehicle,
    submit,
  }
}

export type UseClientForm = ReturnType<typeof useClientForm>
