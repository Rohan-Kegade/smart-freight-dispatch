import { apiDelete, apiGet, apiPatch, apiPost } from "@/services/apiClient"
import type { NewRoleInput, RoleDefinition } from "@/types/settings"

interface ListResponse {
  items: RoleDefinition[]
}

export async function getRoles(): Promise<RoleDefinition[]> {
  const res = await apiGet<ListResponse>("/api/roles")
  return res.items
}

export async function createRole(input: NewRoleInput): Promise<RoleDefinition> {
  return apiPost<RoleDefinition>("/api/roles", input)
}

export async function updateRolePermissions(id: string, permissions: RoleDefinition["permissions"]): Promise<RoleDefinition> {
  return apiPatch<RoleDefinition>(`/api/roles/${id}`, { permissions })
}

export async function deleteRole(id: string): Promise<void> {
  await apiDelete(`/api/roles/${id}`)
}
