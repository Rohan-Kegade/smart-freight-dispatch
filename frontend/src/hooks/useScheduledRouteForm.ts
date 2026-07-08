import { useCallback, useMemo, useState } from "react"
import { createRoute, updateRoute } from "@/services/scheduledRouteService"
import { blankScheduledRouteForm, formToRoutePayload, routeToForm, validateScheduledRouteForm } from "@/lib/scheduled-route-utils"
import type { CargoCategory } from "@/types/request"
import type { DayOfWeek, ScheduledRoute, ScheduledRouteForm } from "@/types/scheduled-route"

export function useScheduledRouteForm(initial?: ScheduledRoute) {
  const [form, setForm] = useState<ScheduledRouteForm>(() => (initial ? routeToForm(initial) : blankScheduledRouteForm()))
  const [submitting, setSubmitting] = useState(false)

  const resetForm = useCallback((next?: ScheduledRoute) => setForm(next ? routeToForm(next) : blankScheduledRouteForm()), [])

  const setFormField = useCallback(<K extends keyof ScheduledRouteForm>(key: K, value: ScheduledRouteForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
  }, [])

  const toggleDayOfWeek = useCallback((day: DayOfWeek) => {
    setForm((f) => {
      const has = f.daysOfWeek.includes(day)
      return { ...f, daysOfWeek: has ? f.daysOfWeek.filter((d) => d !== day) : [...f.daysOfWeek, day] }
    })
  }, [])

  const toggleCategory = useCallback((tag: CargoCategory) => {
    setForm((f) => {
      const has = f.categories.includes(tag)
      return { ...f, categories: has ? f.categories.filter((c) => c !== tag) : [...f.categories, tag] }
    })
  }, [])

  const errors = useMemo(() => validateScheduledRouteForm(form), [form])
  const isValid = Object.keys(errors).length === 0

  const submit = useCallback(async (): Promise<ScheduledRoute | null> => {
    const errs = validateScheduledRouteForm(form)
    if (Object.keys(errs).length > 0) return null
    setSubmitting(true)
    try {
      const payload = formToRoutePayload(form)
      const saved = form.id ? await updateRoute(form.id, payload) : await createRoute(payload)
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
    toggleDayOfWeek,
    toggleCategory,
    submit,
  }
}

export type UseScheduledRouteForm = ReturnType<typeof useScheduledRouteForm>
