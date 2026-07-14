import { useCallback, useState, type FormEvent } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { acceptInvite } from "@/services/userService"
import { errorMessage } from "@/services/apiClient"
import { validateConfirmPassword, validateSignupPassword } from "@/lib/auth-utils"

export function useAcceptInviteForm() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token") ?? ""
  const { setSession } = useAuth()
  const navigate = useNavigate()

  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [touched, setTouched] = useState<{ password?: boolean; confirmPassword?: boolean }>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState("")

  const passwordError = touched.password ? validateSignupPassword(password) : undefined
  const confirmPasswordError = touched.confirmPassword ? validateConfirmPassword(password, confirmPassword) : undefined

  const blurPassword = useCallback(() => setTouched((t) => ({ ...t, password: true })), [])
  const blurConfirmPassword = useCallback(() => setTouched((t) => ({ ...t, confirmPassword: true })), [])
  const toggleShowPassword = useCallback(() => setShowPassword((v) => !v), [])
  const toggleShowConfirmPassword = useCallback(() => setShowConfirmPassword((v) => !v), [])

  const submit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault()
      setTouched({ password: true, confirmPassword: true })
      if (!token) {
        setFormError("This invite link is missing its token — ask your admin to resend it.")
        return
      }
      if (validateSignupPassword(password) || validateConfirmPassword(password, confirmPassword)) return

      setSubmitting(true)
      setFormError("")
      try {
        const result = await acceptInvite(token, password)
        setSession(result)
        navigate(result.user.driverId ? "/driver-portal" : "/dashboard", { replace: true })
      } catch (err) {
        setFormError(errorMessage(err))
      } finally {
        setSubmitting(false)
      }
    },
    [token, password, confirmPassword, setSession, navigate]
  )

  return {
    hasToken: !!token,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    passwordError,
    confirmPasswordError,
    blurPassword,
    blurConfirmPassword,
    showPassword,
    toggleShowPassword,
    showConfirmPassword,
    toggleShowConfirmPassword,
    submitting,
    formError,
    submit,
  }
}

export type UseAcceptInviteForm = ReturnType<typeof useAcceptInviteForm>
