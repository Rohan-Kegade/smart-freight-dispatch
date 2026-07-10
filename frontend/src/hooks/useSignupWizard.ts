import { useCallback, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { signUp } from "@/services/authService"
import { errorMessage } from "@/services/apiClient"
import { validateConfirmPassword, validateEmail, validateRequired, validateSignupPassword } from "@/lib/auth-utils"
import type { OrgSize } from "@/types/organization"

export type SignupStep = "company" | "admin" | "confirm"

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

export function useSignupWizard() {
  const { setSession } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState<SignupStep>("company")

  const [company, setCompany] = useState<CompanyForm>({ companyName: "", industry: "Freight & Logistics", size: "", country: "India" })
  const [companyTouched, setCompanyTouched] = useState<{ companyName?: boolean; country?: boolean }>({})

  const [admin, setAdmin] = useState<AdminForm>({ fullName: "", email: "", phone: "", password: "", confirmPassword: "" })
  const [adminTouched, setAdminTouched] = useState<{ fullName?: boolean; email?: boolean; password?: boolean; confirmPassword?: boolean }>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [agreeToTerms, setAgreeToTerms] = useState(false)
  const [attemptedConfirm, setAttemptedConfirm] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState("")

  // --- Step 1: Company Details ---
  const setCompanyField = useCallback(<K extends keyof CompanyForm>(key: K, value: CompanyForm[K]) => {
    setCompany((c) => ({ ...c, [key]: value }))
  }, [])
  const blurCompanyName = useCallback(() => setCompanyTouched((t) => ({ ...t, companyName: true })), [])
  const blurCountry = useCallback(() => setCompanyTouched((t) => ({ ...t, country: true })), [])

  const companyNameError = companyTouched.companyName ? validateRequired(company.companyName, "Company name") : undefined
  const countryError = companyTouched.country ? validateRequired(company.country, "Country") : undefined

  const continueFromCompany = useCallback(() => {
    setCompanyTouched({ companyName: true, country: true })
    if (validateRequired(company.companyName, "Company name") || validateRequired(company.country, "Country")) return
    setStep("admin")
  }, [company.companyName, company.country])

  // --- Step 2: Admin Account ---
  const setAdminField = useCallback(<K extends keyof AdminForm>(key: K, value: AdminForm[K]) => {
    setAdmin((a) => ({ ...a, [key]: value }))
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

  const continueFromAdmin = useCallback(() => {
    setAdminTouched({ fullName: true, email: true, password: true, confirmPassword: true })
    const hasErrors = [
      validateRequired(admin.fullName, "Full name"),
      validateEmail(admin.email),
      validateSignupPassword(admin.password),
      validateConfirmPassword(admin.password, admin.confirmPassword),
    ].some(Boolean)
    if (hasErrors) return
    setStep("confirm")
  }, [admin])

  // --- Step 3: Confirm & Terms ---
  const backToAdmin = useCallback(() => setStep("admin"), [])
  const toggleAgreeToTerms = useCallback(() => setAgreeToTerms((v) => !v), [])

  // Signup activates the account immediately (no email service to verify through), so this
  // logs the new Super Admin straight in rather than routing through a "verify email" step.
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
      setSession(result)
      navigate("/dashboard", { replace: true, state: { justSignedUp: true } })
    } catch (err) {
      setSubmitError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }, [agreeToTerms, company, admin, setSession, navigate])

  return {
    step,

    company,
    setCompanyField,
    companyNameError,
    countryError,
    // Kept for the step components' existing props — signup no longer pre-checks
    // availability before the final submit, so these never populate anymore.
    companyError: "",
    checkingCompany: false,
    blurCompanyName,
    blurCountry,
    continueFromCompany,

    admin,
    setAdminField,
    fullNameError,
    emailFormatError,
    adminEmailError: "",
    passwordError,
    confirmPasswordError,
    checkingEmail: false,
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
  }
}

export type UseSignupWizard = ReturnType<typeof useSignupWizard>
