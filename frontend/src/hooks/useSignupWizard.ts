import { useCallback, useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { checkCompanyNameAvailable, checkEmailAvailable, resendVerificationEmail, signUp, verifyEmail } from "@/services/authService"
import { validateConfirmPassword, validateEmail, validateRequired, validateSignupPassword } from "@/lib/auth-utils"
import type { OrgSize } from "@/types/organization"

export type SignupStep = "company" | "admin" | "confirm" | "verify"

interface CompanyForm {
  companyName: string
  industry: string
  size: OrgSize | ""
  country: string
}

interface AdminForm {
  fullName: string
  email: string
  phone: string
  password: string
  confirmPassword: string
}

const RESEND_COOLDOWN_S = 30

export function useSignupWizard() {
  const { setSession } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState<SignupStep>("company")

  const [company, setCompany] = useState<CompanyForm>({ companyName: "", industry: "Freight & Logistics", size: "", country: "India" })
  const [companyTouched, setCompanyTouched] = useState<{ companyName?: boolean; country?: boolean }>({})
  const [companyError, setCompanyError] = useState("")
  const [checkingCompany, setCheckingCompany] = useState(false)

  const [admin, setAdmin] = useState<AdminForm>({ fullName: "", email: "", phone: "", password: "", confirmPassword: "" })
  const [adminTouched, setAdminTouched] = useState<{ fullName?: boolean; email?: boolean; password?: boolean; confirmPassword?: boolean }>({})
  const [adminEmailError, setAdminEmailError] = useState("")
  const [checkingEmail, setCheckingEmail] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [agreeToTerms, setAgreeToTerms] = useState(false)
  const [attemptedConfirm, setAttemptedConfirm] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState("")

  const [createdEmail, setCreatedEmail] = useState("")
  const [createdUserId, setCreatedUserId] = useState("")
  const [resendCooldown, setResendCooldown] = useState(0)
  const [resendSending, setResendSending] = useState(false)
  const [verifying, setVerifying] = useState(false)

  const cooldownTimer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)

  useEffect(() => {
    return () => {
      if (cooldownTimer.current) clearInterval(cooldownTimer.current)
    }
  }, [])

  const startCooldown = useCallback(() => {
    setResendCooldown(RESEND_COOLDOWN_S)
    if (cooldownTimer.current) clearInterval(cooldownTimer.current)
    cooldownTimer.current = setInterval(() => {
      setResendCooldown((s) => {
        if (s <= 1) {
          if (cooldownTimer.current) clearInterval(cooldownTimer.current)
          return 0
        }
        return s - 1
      })
    }, 1000)
  }, [])

  // --- Step 1: Company Details ---
  const setCompanyField = useCallback(<K extends keyof CompanyForm>(key: K, value: CompanyForm[K]) => {
    setCompany((c) => ({ ...c, [key]: value }))
    setCompanyError("")
  }, [])
  const blurCompanyName = useCallback(() => setCompanyTouched((t) => ({ ...t, companyName: true })), [])
  const blurCountry = useCallback(() => setCompanyTouched((t) => ({ ...t, country: true })), [])

  const companyNameError = companyTouched.companyName ? validateRequired(company.companyName, "Company name") : undefined
  const countryError = companyTouched.country ? validateRequired(company.country, "Country") : undefined

  const continueFromCompany = useCallback(async () => {
    setCompanyTouched({ companyName: true, country: true })
    if (validateRequired(company.companyName, "Company name") || validateRequired(company.country, "Country")) return

    setCheckingCompany(true)
    setCompanyError("")
    try {
      const available = await checkCompanyNameAvailable(company.companyName)
      if (!available) {
        setCompanyError("An organization with this name is already registered.")
        return
      }
      setStep("admin")
    } finally {
      setCheckingCompany(false)
    }
  }, [company.companyName, company.country])

  // --- Step 2: Admin Account ---
  const setAdminField = useCallback(<K extends keyof AdminForm>(key: K, value: AdminForm[K]) => {
    setAdmin((a) => ({ ...a, [key]: value }))
    if (key === "email") setAdminEmailError("")
  }, [])
  const blurAdminField = useCallback((key: "fullName" | "email" | "password" | "confirmPassword") => {
    setAdminTouched((t) => ({ ...t, [key]: true }))
  }, [])
  const toggleShowPassword = useCallback(() => setShowPassword((v) => !v), [])
  const toggleShowConfirmPassword = useCallback(() => setShowConfirmPassword((v) => !v), [])

  const fullNameError = adminTouched.fullName ? validateRequired(admin.fullName, "Full name") : undefined
  const emailFormatError = adminTouched.email ? validateEmail(admin.email) : undefined
  const passwordError = adminTouched.password ? validateSignupPassword(admin.password) : undefined
  const confirmPasswordError = adminTouched.confirmPassword ? validateConfirmPassword(admin.password, admin.confirmPassword) : undefined

  const backToCompany = useCallback(() => setStep("company"), [])

  const continueFromAdmin = useCallback(async () => {
    setAdminTouched({ fullName: true, email: true, password: true, confirmPassword: true })
    const hasErrors = [
      validateRequired(admin.fullName, "Full name"),
      validateEmail(admin.email),
      validateSignupPassword(admin.password),
      validateConfirmPassword(admin.password, admin.confirmPassword),
    ].some(Boolean)
    if (hasErrors) return

    setCheckingEmail(true)
    setAdminEmailError("")
    try {
      const available = await checkEmailAvailable(admin.email)
      if (!available) {
        setAdminEmailError("An account with this email already exists. Try signing in instead.")
        return
      }
      setStep("confirm")
    } finally {
      setCheckingEmail(false)
    }
  }, [admin])

  // --- Step 3: Confirm & Terms ---
  const backToAdmin = useCallback(() => setStep("admin"), [])
  const toggleAgreeToTerms = useCallback(() => setAgreeToTerms((v) => !v), [])

  const createAccount = useCallback(async () => {
    setAttemptedConfirm(true)
    if (!agreeToTerms) return

    setSubmitting(true)
    setSubmitError("")
    try {
      const result = await signUp(
        { companyName: company.companyName, industry: company.industry, size: company.size, country: company.country },
        { fullName: admin.fullName, email: admin.email, phone: admin.phone, password: admin.password }
      )
      setCreatedEmail(result.user.email)
      setCreatedUserId(result.user.id)
      setStep("verify")
      startCooldown()
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }, [agreeToTerms, company, admin, startCooldown])

  // --- Step 4: Verify Email ---
  const resend = useCallback(async () => {
    if (resendCooldown > 0 || resendSending) return
    setResendSending(true)
    try {
      await resendVerificationEmail(createdEmail)
      startCooldown()
    } finally {
      setResendSending(false)
    }
  }, [resendCooldown, resendSending, createdEmail, startCooldown])

  const simulateVerify = useCallback(async () => {
    setVerifying(true)
    try {
      const result = await verifyEmail(createdUserId)
      setSession(result)
      navigate("/dashboard", { replace: true, state: { justSignedUp: true } })
    } finally {
      setVerifying(false)
    }
  }, [createdUserId, setSession, navigate])

  return {
    step,

    company,
    setCompanyField,
    companyNameError,
    countryError,
    companyError,
    checkingCompany,
    blurCompanyName,
    blurCountry,
    continueFromCompany,

    admin,
    setAdminField,
    fullNameError,
    emailFormatError,
    adminEmailError,
    passwordError,
    confirmPasswordError,
    checkingEmail,
    showPassword,
    toggleShowPassword,
    showConfirmPassword,
    toggleShowConfirmPassword,
    blurAdminField,
    backToCompany,
    continueFromAdmin,

    agreeToTerms,
    toggleAgreeToTerms,
    attemptedConfirm,
    submitting,
    submitError,
    backToAdmin,
    createAccount,

    createdEmail,
    resendCooldown,
    resendSending,
    resend,
    verifying,
    simulateVerify,
  }
}

export type UseSignupWizard = ReturnType<typeof useSignupWizard>
