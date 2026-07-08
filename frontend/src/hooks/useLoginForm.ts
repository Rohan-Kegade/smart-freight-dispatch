import { useCallback, useState, type FormEvent } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { getUserPreferencesSync } from "@/services/settingsService"
import { validateEmail, validatePassword } from "@/lib/auth-utils"

interface LocationState {
  from?: { pathname: string }
}

export function useLoginForm() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean }>({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState("")

  const emailError = touched.email ? validateEmail(email) : undefined
  const passwordError = touched.password ? validatePassword(password) : undefined

  const blurEmail = useCallback(() => setTouched((t) => ({ ...t, email: true })), [])
  const blurPassword = useCallback(() => setTouched((t) => ({ ...t, password: true })), [])
  const toggleShowPassword = useCallback(() => setShowPassword((v) => !v), [])
  const toggleRemember = useCallback(() => setRemember((v) => !v), [])

  const submit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault()
      setTouched({ email: true, password: true })
      setFormError("")

      if (validateEmail(email) || validatePassword(password)) return

      setSubmitting(true)
      try {
        await login(email, password)
        const from = (location.state as LocationState | null)?.from?.pathname
        navigate(from || getUserPreferencesSync().defaultLandingPage || "/dashboard", { replace: true })
      } catch (err) {
        setFormError(err instanceof Error ? err.message : "Something went wrong. Please try again.")
      } finally {
        setSubmitting(false)
      }
    },
    [email, password, login, navigate, location]
  )

  return {
    email,
    setEmail,
    password,
    setPassword,
    remember,
    toggleRemember,
    showPassword,
    toggleShowPassword,
    emailError,
    passwordError,
    blurEmail,
    blurPassword,
    submitting,
    formError,
    submit,
  }
}

export type UseLoginForm = ReturnType<typeof useLoginForm>
