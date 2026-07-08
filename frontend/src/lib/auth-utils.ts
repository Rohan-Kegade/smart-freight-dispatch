export function validateEmail(email: string): string | undefined {
  if (!email.trim()) return "Email is required"
  if (!/^\S+@\S+\.\S+$/.test(email)) return "Enter a valid email address"
  return undefined
}

export function validatePassword(password: string): string | undefined {
  if (!password) return "Password is required"
  return undefined
}

export function validateRequired(value: string, label: string): string | undefined {
  if (!value.trim()) return `${label} is required`
  return undefined
}

/** Stricter than `validatePassword` — used for account creation, not plain sign-in. */
export function validateSignupPassword(password: string): string | undefined {
  if (!password) return "Password is required"
  if (password.length < 8) return "Must be at least 8 characters"
  if (!/[0-9]/.test(password)) return "Must include at least one number"
  return undefined
}

export function validateConfirmPassword(password: string, confirm: string): string | undefined {
  if (!confirm) return "Please confirm your password"
  if (password !== confirm) return "Passwords do not match"
  return undefined
}

export interface PasswordStrength {
  level: 0 | 1 | 2 | 3
  label: string
  color: string
}

export function passwordStrength(password: string): PasswordStrength {
  if (!password) return { level: 0, label: "", color: "#e2e8f0" }

  let points = 0
  if (password.length >= 8) points++
  if (password.length >= 12) points++
  if (/[0-9]/.test(password)) points++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) points++
  if (/[^a-zA-Z0-9]/.test(password)) points++

  if (points <= 1) return { level: 1, label: "Weak", color: "#dc2626" }
  if (points <= 3) return { level: 2, label: "Medium", color: "#d97706" }
  return { level: 3, label: "Strong", color: "#16a34a" }
}
