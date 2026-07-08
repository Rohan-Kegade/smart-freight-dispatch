import { defaultSettings } from "@/lib/mock-data/settings"
import type {
  AppSettings,
  ComplianceThresholds,
  IntegrationConfig,
  MatchingConfig,
  NewUserInput,
  NotificationConfig,
  RoleDefinition,
  UserAccount,
  UserAccountStatus,
  UserRoleName,
} from "@/types/settings"

// In-memory store standing in for a backend — same shape/pattern as clientService.ts /
// scheduledRouteService.ts, so swapping for real API calls later is a same-signature diff.
let store: AppSettings = clone(defaultSettings)

function clone(s: AppSettings): AppSettings {
  return {
    company: { ...s.company },
    users: s.users.map((u) => ({ ...u })),
    roles: s.roles.map((r) => ({ ...r, permissions: Object.fromEntries(Object.entries(r.permissions).map(([k, v]) => [k, { ...v }])) as RoleDefinition["permissions"] })),
    matching: { weights: { ...s.matching.weights }, hardConstraints: { ...s.matching.hardConstraints }, recommendationCount: s.matching.recommendationCount },
    notifications: { events: s.notifications.events.map((e) => ({ ...e, channels: [...e.channels], placeholders: [...e.placeholders] })), documentExpiryLeadDays: s.notifications.documentExpiryLeadDays, dutyHourWarningLeadHours: s.notifications.dutyHourWarningLeadHours },
    compliance: { ...s.compliance },
    integrations: { aiVoice: { ...s.integrations.aiVoice }, maps: { ...s.integrations.maps }, smsGateway: { ...s.integrations.smsGateway } },
    preferences: { ...s.preferences },
    updatedAt: s.updatedAt,
  }
}

function settle<T>(value: T, ms = 150): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

function touch() {
  store.updatedAt = new Date().toISOString()
}

export async function getSettings(): Promise<AppSettings> {
  return settle(clone(store))
}

export async function updateCompany(patch: Partial<AppSettings["company"]>): Promise<AppSettings["company"]> {
  store.company = { ...store.company, ...patch }
  touch()
  return settle({ ...store.company })
}

export async function updateMatchingConfig(patch: Partial<MatchingConfig>): Promise<MatchingConfig> {
  store.matching = {
    weights: { ...store.matching.weights, ...(patch.weights ?? {}) },
    hardConstraints: { ...store.matching.hardConstraints, ...(patch.hardConstraints ?? {}) },
    recommendationCount: patch.recommendationCount ?? store.matching.recommendationCount,
  }
  touch()
  return settle({ weights: { ...store.matching.weights }, hardConstraints: { ...store.matching.hardConstraints }, recommendationCount: store.matching.recommendationCount })
}

export async function updateNotificationConfig(patch: Partial<NotificationConfig>): Promise<NotificationConfig> {
  store.notifications = {
    events: patch.events ?? store.notifications.events,
    documentExpiryLeadDays: patch.documentExpiryLeadDays ?? store.notifications.documentExpiryLeadDays,
    dutyHourWarningLeadHours: patch.dutyHourWarningLeadHours ?? store.notifications.dutyHourWarningLeadHours,
  }
  touch()
  return settle({ ...store.notifications, events: store.notifications.events.map((e) => ({ ...e })) })
}

export async function updateComplianceThresholds(patch: Partial<ComplianceThresholds>): Promise<ComplianceThresholds> {
  store.compliance = { ...store.compliance, ...patch }
  touch()
  return settle({ ...store.compliance })
}

export async function updateIntegrationConfig(patch: Partial<IntegrationConfig>): Promise<IntegrationConfig> {
  store.integrations = {
    aiVoice: { ...store.integrations.aiVoice, ...(patch.aiVoice ?? {}) },
    maps: { ...store.integrations.maps, ...(patch.maps ?? {}) },
    smsGateway: { ...store.integrations.smsGateway, ...(patch.smsGateway ?? {}) },
  }
  touch()
  return settle({ aiVoice: { ...store.integrations.aiVoice }, maps: { ...store.integrations.maps }, smsGateway: { ...store.integrations.smsGateway } })
}

export async function updateUserPreferences(patch: Partial<AppSettings["preferences"]>): Promise<AppSettings["preferences"]> {
  store.preferences = { ...store.preferences, ...patch }
  touch()
  return settle({ ...store.preferences })
}

/** Simulates a provider handshake — 80% chance of success, matching how integrations behave in the real world. */
export async function testIntegrationConnection(key: keyof IntegrationConfig): Promise<IntegrationConnectionResult> {
  const entry = store.integrations[key]
  const ok = !!entry.apiKey && Math.random() > 0.2
  const status = entry.apiKey ? (ok ? "connected" : "error") : "not_connected"
  store.integrations = { ...store.integrations, [key]: { ...entry, status } }
  touch()
  return settle({ status, message: ok ? "Connection successful" : entry.apiKey ? "Provider rejected the credentials" : "No API key set" }, 700)
}

export interface IntegrationConnectionResult {
  status: IntegrationConfig["aiVoice"]["status"]
  message: string
}

export async function addUser(input: NewUserInput): Promise<UserAccount> {
  const user: UserAccount = { id: `U-${Date.now().toString().slice(-6)}`, name: input.name, email: input.email, role: input.role, status: "invited", lastLogin: null }
  store.users = [user, ...store.users]
  touch()
  return settle(clone(store).users[0])
}

export async function updateUser(id: string, patch: Partial<Pick<UserAccount, "name" | "email" | "role">>): Promise<UserAccount> {
  let updated: UserAccount | undefined
  store.users = store.users.map((u) => {
    if (u.id !== id) return u
    updated = { ...u, ...patch }
    return updated
  })
  if (!updated) throw new Error(`User ${id} not found`)
  touch()
  return settle({ ...updated })
}

export async function setUserStatus(id: string, status: UserAccountStatus): Promise<UserAccount> {
  let updated: UserAccount | undefined
  store.users = store.users.map((u) => {
    if (u.id !== id) return u
    updated = { ...u, status }
    return updated
  })
  if (!updated) throw new Error(`User ${id} not found`)
  touch()
  return settle({ ...updated })
}

export async function updateRolePermissions(roleName: UserRoleName, permissions: RoleDefinition["permissions"]): Promise<RoleDefinition> {
  let updated: RoleDefinition | undefined
  store.roles = store.roles.map((r) => {
    if (r.name !== roleName) return r
    updated = { ...r, permissions }
    return updated
  })
  if (!updated) throw new Error(`Role ${roleName} not found`)
  touch()
  return settle({ ...updated, permissions: { ...updated.permissions } })
}

// --- Synchronous readers -----------------------------------------------------------
// The in-memory store never needs an await to read, so other modules (Driver Master,
// Vehicle Master, the schedule Gantts, the Matching engine) can call these inline during
// render instead of threading async state through call sites that were previously plain
// constants. Mirrors the `getClientRate` sync-helper precedent in clientService.ts.

export function getComplianceThresholdsSync(): ComplianceThresholds {
  return { ...store.compliance }
}

export function getMatchingConfigSync(): MatchingConfig {
  return { weights: { ...store.matching.weights }, hardConstraints: { ...store.matching.hardConstraints }, recommendationCount: store.matching.recommendationCount }
}

export function getUserPreferencesSync(): AppSettings["preferences"] {
  return { ...store.preferences }
}
