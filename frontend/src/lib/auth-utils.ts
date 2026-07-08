export function validateEmail(email: string): string | undefined {
  if (!email.trim()) return "Email is required"
  if (!/^\S+@\S+\.\S+$/.test(email)) return "Enter a valid email address"
  return undefined
}

export function validatePassword(password: string): string | undefined {
  if (!password) return "Password is required"
  return undefined
}
