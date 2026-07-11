import { apiGet, apiPut } from "@/services/apiClient"
import { defaultSettings } from "@/lib/mock-data/settings"
import type { AppSettings, ComplianceThresholds, IntegrationConfig, MatchingConfig, NotificationConfig, RoleDefinition } from "@/types/settings"

// In-memory store standing in for a backend — same shape/pattern as clientService.ts /
// scheduledRouteService.ts, so swapping for real API calls later is a same-signature diff.
// Matching Engine config and Company Profile are real (backend-persisted via
// OrganizationSettings.matching and Organization respectively) — the other 5 tabs stay on
// this in-memory store.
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
  // Both are permission-gated on the backend ("settings:view") — a user without that
  // permission still reaches this page now for My Profile/General Preferences, so a 403
  // here must fall back to the last-known/mock value instead of rejecting the whole
  // Promise.all and breaking every tab's hook (they all share this one aggregate call).
  const [matching, company] = await Promise.all([
    loadMatchingConfig().catch(() => store.matching),
    loadCompanyProfile().catch(() => store.company),
  ])
  return { ...clone(store), matching, company }
}

export async function updateCompany(patch: Partial<AppSettings["company"]>): Promise<AppSettings["company"]> {
  const updated = await apiPut<AppSettings["company"]>("/api/organization-settings/profile", patch)
  store.company = updated
  touch()
  return updated
}

export async function updateMatchingConfig(patch: Partial<MatchingConfig>): Promise<MatchingConfig> {
  const updated = await apiPut<MatchingConfig>("/api/organization-settings/matching", patch)
  matchingCache = updated
  store.matching = updated
  touch()
  return updated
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

// --- Synchronous readers -----------------------------------------------------------
// The in-memory store never needs an await to read, so other modules (Driver Master,
// Vehicle Master, the schedule Gantts, the Matching engine) can call these inline during
// render instead of threading async state through call sites that were previously plain
// constants. Mirrors the `getClientRate` sync-helper precedent in clientService.ts.

export function getComplianceThresholdsSync(): ComplianceThresholds {
  return { ...store.compliance }
}

// Matching config is real (backend-persisted), so a sync reader needs a cache — populated by
// loadMatchingConfig()/getSettings()/updateMatchingConfig(). Falls back to the shipped default
// until the first fetch resolves (mirrors the mock defaults every other section still uses).
let matchingCache: MatchingConfig | null = null

export async function loadMatchingConfig(): Promise<MatchingConfig> {
  const config = await apiGet<MatchingConfig>("/api/organization-settings/matching")
  matchingCache = config
  store.matching = config
  return config
}

// Company Profile is also real (backend-persisted via Organization). Nothing outside the
// Preferences tab reads it, so unlike matching there's no need for a sync cache/reader.
export async function loadCompanyProfile(): Promise<AppSettings["company"]> {
  const profile = await apiGet<AppSettings["company"]>("/api/organization-settings/profile")
  store.company = profile
  return profile
}

export function getMatchingConfigSync(): MatchingConfig {
  const config = matchingCache ?? store.matching
  return { weights: { ...config.weights }, hardConstraints: { ...config.hardConstraints }, recommendationCount: config.recommendationCount }
}

export function getUserPreferencesSync(): AppSettings["preferences"] {
  return { ...store.preferences }
}
