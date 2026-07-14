import { apiDelete, apiGet, apiPatch, apiPost } from "@/services/apiClient"
import type { LoginResult } from "@/services/authService"
import type { NewUserInput, UserAccount } from "@/types/settings"

interface ListResponse {
  items: UserAccount[]
}

export async function getUsers(): Promise<UserAccount[]> {
  const res = await apiGet<ListResponse>("/api/users")
  return res.items
}

export interface InviteUserResult {
  user: UserAccount
  // No email service exists yet — the caller is responsible for surfacing this link to the
  // admin (share it manually) since nothing gets emailed.
  inviteUrl: string
}

export async function inviteUser(input: NewUserInput): Promise<InviteUserResult> {
  return apiPost<InviteUserResult>("/api/users/invite", input)
}

export interface InviteDriverInput {
  name: string
  email: string
  driverId: string
}

/** Same invite/accept-invite flow as inviteUser above — the backend auto-assigns the org's
 * "Driver" system role and links the account to this driver record instead of taking a roleId. */
export async function inviteDriverToPortal(input: InviteDriverInput): Promise<InviteUserResult> {
  return apiPost<InviteUserResult>("/api/users/invite", input)
}

export async function updateUser(id: string, patch: Partial<{ name: string; email: string; roleId: string }>): Promise<UserAccount> {
  return apiPatch<UserAccount>(`/api/users/${id}`, patch)
}

export async function setUserStatus(id: string, status: "active" | "inactive"): Promise<UserAccount> {
  return apiPatch<UserAccount>(`/api/users/${id}/status`, { status })
}

export async function deleteUser(id: string): Promise<void> {
  await apiDelete(`/api/users/${id}`)
}

export async function acceptInvite(token: string, password: string): Promise<LoginResult> {
  return apiPost<LoginResult>("/api/users/accept-invite", { token, password })
}
