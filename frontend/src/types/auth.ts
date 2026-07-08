// The authenticated user is the same `UserAccount` shape Settings → Users & Roles manages
// (not a separate auth-only type) — a Super Admin created via signup should be the exact
// same record an admin would see/edit later in Settings.
export type { UserAccount as AuthUser } from "@/types/settings"
