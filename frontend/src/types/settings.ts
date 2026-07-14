import type { WeightUnit } from "@/types/common"
import type { LanguageCode } from "@/i18n/languages"

export type { WeightUnit } from "@/types/common"

// Company Profile
export interface CompanyProfile {
  companyName: string
  logoUrl: string
  registeredAddress: string
  gstin: string
  contactEmail: string
  contactPhone: string
  businessHoursStart: string
  businessHoursEnd: string
  timezone: string
  defaultCurrency: string
}

// Users & Roles
export const systemRoleNames = ["Super Admin", "Dispatcher", "Ops Manager", "Viewer"] as const
// A role is no longer restricted to the 4 built-in names — admins with the right
// permission can create custom roles at runtime, so this widens to `string`. The 4
// system roles above remain reserved names (see validateNewRole) and Super Admin is
// the one role whose permissions can never be edited, see SUPER_ADMIN_ROLE_NAME below.
export type UserRoleName = string

/** The one role nobody — not even another Super Admin — can strip permissions from. Enforced in settingsService and mirrored in the UI. */
export const SUPER_ADMIN_ROLE_NAME: UserRoleName = "Super Admin"

/** Auto-provisioned the first time a driver is invited to the Driver Portal (see POST /api/users/invite).
 *  Picking it from the plain Add User form would create an account with this role name but no `driverId`
 *  link — indistinguishable from a real driver account until login fails — so it's excluded from that
 *  dropdown; driver accounts must be created via Driver Master's "Invite to Driver Portal" instead. */
export const DRIVER_ROLE_NAME: UserRoleName = "Driver"

export type UserAccountStatus = "active" | "inactive" | "invited"

export interface UserAccount {
  id: string
  name: string
  email: string
  avatarUrl: string
  role: UserRoleName
  status: UserAccountStatus
  lastLogin: string | null
  /** Set when this account is a driver's own portal login — see the Driver Portal feature. */
  driverId: string | null
}

export interface NewUserInput {
  name: string
  email: string
  roleId: string
}

export const permissionModules = [
  "requests",
  "matching",
  "fleet",
  "drivers",
  "clients",
  "scheduledRoutes",
  "tripTracking",
  "settings",
] as const
export type PermissionModule = (typeof permissionModules)[number]

export const permissionModuleLabels: Record<PermissionModule, string> = {
  requests: "Requests",
  matching: "Matching",
  fleet: "Fleet",
  drivers: "Drivers",
  clients: "Clients",
  scheduledRoutes: "Scheduled Routes",
  tripTracking: "Trip Tracking",
  settings: "Settings",
}

export interface ModulePermissions {
  view: boolean
  create: boolean
  edit: boolean
  delete: boolean
}

export interface RoleDefinition {
  id: string
  name: UserRoleName
  description: string
  isSystemRole: boolean
  permissions: Record<PermissionModule, ModulePermissions>
}

export interface NewRoleInput {
  name: string
  description: string
}

// Matching Engine Configuration
export interface MatchingWeights {
  proximity: number
  capacityFit: number
  cargoCompatibility: number
  certificationMatch: number
  costMargin: number
  vehicleIdleTime: number
  dutyHoursBuffer: number
}

export type MatchingWeightKey = keyof MatchingWeights

export const matchingWeightMeta: Record<MatchingWeightKey, { label: string; hint: string }> = {
  proximity: { label: "Proximity / Distance", hint: "Increasing this favors vehicles closer to the pickup point, even if a farther one is otherwise a better fit." },
  capacityFit: { label: "Capacity Fit", hint: "Increasing this favors vehicles whose weight/volume capacity closely matches the cargo, reducing wasted capacity." },
  cargoCompatibility: { label: "Cargo Compatibility", hint: "Increasing this more strongly rewards exact cargo-category matches (reefer, hazmat, ODC, etc.)." },
  certificationMatch: { label: "Driver Certification Match", hint: "Increasing this favors drivers with certifications tailored to the cargo (cold-chain, hazmat) over generalists." },
  costMargin: { label: "Cost / Margin", hint: "Increasing this will favor cheaper vehicles even if slightly farther away or a slightly looser fit." },
  vehicleIdleTime: { label: "Vehicle Idle Time (fairness)", hint: "Increasing this spreads trips across the fleet, avoiding always picking the same idle vehicle." },
  dutyHoursBuffer: { label: "Duty-Hours Buffer", hint: "Increasing this favors drivers further from their duty-hour limit, leaving more slack for delays." },
}

export interface HardConstraints {
  blockExpiredDocuments: boolean
  blockDutyHourExceeded: boolean
  blockCargoMismatch: boolean
}

export interface MatchingConfig {
  weights: MatchingWeights
  hardConstraints: HardConstraints
  recommendationCount: number
}

// Notifications & Templates
export const notificationEventKeys = [
  "requestAssigned",
  "driverNotified",
  "clientConfirmed",
  "tripDelayed",
  "documentExpiry",
  "dutyHourWarning",
] as const
export type NotificationEventKey = (typeof notificationEventKeys)[number]

export type NotificationChannel = "sms" | "whatsapp" | "email" | "inApp"

export interface NotificationEventConfig {
  key: NotificationEventKey
  label: string
  description: string
  enabled: boolean
  channels: NotificationChannel[]
  template: string
  placeholders: string[]
}

export interface NotificationConfig {
  events: NotificationEventConfig[]
  documentExpiryLeadDays: number
  dutyHourWarningLeadHours: number
}

// Compliance & Thresholds
export interface ComplianceThresholds {
  documentExpiryWarningDays: number
  maxDutyHoursPerDay: number
  maxDutyHoursPerWeek: number
  mandatoryRestHoursAfterDuty: number
  delayedSlaMinutes: number
}

// Integrations
export type IntegrationConnectionStatus = "connected" | "not_connected" | "error"

export interface IntegrationEntry {
  provider: string
  apiKey: string
  status: IntegrationConnectionStatus
}

export interface IntegrationConfig {
  aiVoice: IntegrationEntry
  maps: IntegrationEntry
  smsGateway: IntegrationEntry
}

// General Preferences (per-user)
export type DateFormatPref = "dd-mm-yyyy" | "mm-dd-yyyy" | "yyyy-mm-dd"
export type DistanceUnit = "km" | "miles"
export type ThemePref = "light" | "dark" | "system"

export interface UserPreferences {
  dateFormat: DateFormatPref
  distanceUnit: DistanceUnit
  weightUnit: WeightUnit
  defaultLandingPage: string
  theme: ThemePref
  language: LanguageCode
}

// Aggregate
export interface AppSettings {
  company: CompanyProfile
  users: UserAccount[]
  roles: RoleDefinition[]
  matching: MatchingConfig
  notifications: NotificationConfig
  compliance: ComplianceThresholds
  integrations: IntegrationConfig
  preferences: UserPreferences
  updatedAt: string
}

export type SettingsSection = keyof Omit<AppSettings, "updatedAt">

export const settingsTabs = ["profile", "company", "users", "matching", "notifications", "compliance", "integrations", "preferences"] as const
export type SettingsTabKey = (typeof settingsTabs)[number]
/** Tabs every authenticated user can reach for their own account, regardless of the
 * "settings" module permission — everything else in settingsTabs is org-wide config. */
export const selfServiceSettingsTabs: SettingsTabKey[] = ["profile", "preferences"]
