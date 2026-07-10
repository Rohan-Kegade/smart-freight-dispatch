import { useCallback, useState, type FormEvent } from "react"
import { useAuth } from "@/context/AuthContext"
import { validateEmail } from "@/lib/auth-utils"

export function useForgotPasswordForm() {
  const { requestPasswordReset } = useAuth()

  const [email, setEmail] = useState("")
  const [touched, setTouched] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  // No email service exists yet — surfaced directly in the UI instead of actually emailed.
  const [resetUrl, setResetUrl] = useState<string | undefined>(undefined)

  const emailError = touched ? validateEmail(email) : undefined

  const submit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault()
      setTouched(true)
      if (validateEmail(email)) return

      setSubmitting(true)
      try {
        const result = await requestPasswordReset(email)
        setResetUrl(result.resetUrl)
        setSent(true)
      } finally {
        setSubmitting(false)
      }
    },
    [email, requestPasswordReset]
  )

  return { email, setEmail, emailError, submitting, sent, resetUrl, submit }
}

export type UseForgotPasswordForm = ReturnType<typeof useForgotPasswordForm>
