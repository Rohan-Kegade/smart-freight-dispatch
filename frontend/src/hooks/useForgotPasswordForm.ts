import { useCallback, useState, type FormEvent } from "react"
import { useAuth } from "@/context/AuthContext"
import { validateEmail } from "@/lib/auth-utils"

export function useForgotPasswordForm() {
  const { requestPasswordReset } = useAuth()

  const [email, setEmail] = useState("")
  const [touched, setTouched] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  const emailError = touched ? validateEmail(email) : undefined

  const submit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault()
      setTouched(true)
      if (validateEmail(email)) return

      setSubmitting(true)
      try {
        await requestPasswordReset(email)
        setSent(true)
      } finally {
        setSubmitting(false)
      }
    },
    [email, requestPasswordReset]
  )

  return { email, setEmail, emailError, submitting, sent, submit }
}

export type UseForgotPasswordForm = ReturnType<typeof useForgotPasswordForm>
