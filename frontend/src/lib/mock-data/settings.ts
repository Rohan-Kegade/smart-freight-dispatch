import type {
  AppSettings,
  ModulePermissions,
  PermissionModule,
  RoleDefinition,
  UserAccount,
} from "@/types/settings"
import { permissionModules } from "@/types/settings"

function perms(view: boolean, create: boolean, edit: boolean, del: boolean): ModulePermissions {
  return { view, create, edit, delete: del }
}

function allModules(fn: (m: PermissionModule) => ModulePermissions): Record<PermissionModule, ModulePermissions> {
  const out = {} as Record<PermissionModule, ModulePermissions>
  for (const m of permissionModules) out[m] = fn(m)
  return out
}

export const defaultRoles: RoleDefinition[] = [
  {
    id: "role-super-admin",
    name: "Super Admin",
    description: "Full access to every module, including Settings and hard-constraint overrides.",
    isSystemRole: true,
    permissions: allModules(() => perms(true, true, true, true)),
  },
  {
    id: "role-dispatcher",
    name: "Dispatcher",
    description: "Day-to-day dispatch operations — requests, matching, tracking. Read-only on Settings.",
    isSystemRole: true,
    permissions: allModules((m) => (m === "settings" ? perms(true, false, false, false) : perms(true, true, true, false))),
  },
  {
    id: "role-ops-manager",
    name: "Ops Manager",
    description: "Full operational control including Fleet, Drivers and Clients. Read-only on Settings.",
    isSystemRole: true,
    permissions: allModules((m) => (m === "settings" ? perms(true, false, false, false) : perms(true, true, true, true))),
  },
  {
    id: "role-viewer",
    name: "Viewer",
    description: "Read-only access across all modules. Cannot create, edit, delete, or open Settings.",
    isSystemRole: true,
    permissions: allModules((m) => (m === "settings" ? perms(false, false, false, false) : perms(true, false, false, false))),
  },
]

export const defaultUsers: UserAccount[] = [
  { id: "U-001", name: "Priya Deshmukh", email: "priya.deshmukh@fleetline.in", avatarUrl: "", role: "Super Admin", status: "active", lastLogin: "2026-07-08T09:12:00", driverId: null },
  { id: "U-002", name: "Rahul Kagne", email: "rahul.kagne@fleetline.in", avatarUrl: "", role: "Dispatcher", status: "active", lastLogin: "2026-07-08T08:45:00", driverId: null },
  { id: "U-003", name: "Sneha Kulkarni", email: "sneha.kulkarni@fleetline.in", avatarUrl: "", role: "Dispatcher", status: "active", lastLogin: "2026-07-07T19:20:00", driverId: null },
  { id: "U-004", name: "Vikram Oak", email: "vikram.oak@fleetline.in", avatarUrl: "", role: "Ops Manager", status: "active", lastLogin: "2026-07-06T11:05:00", driverId: null },
  { id: "U-005", name: "Ananya Joshi", email: "ananya.joshi@fleetline.in", avatarUrl: "", role: "Viewer", status: "inactive", lastLogin: "2026-06-18T14:30:00", driverId: null },
  { id: "U-006", name: "Kunal Bhosale", email: "kunal.bhosale@fleetline.in", avatarUrl: "", role: "Dispatcher", status: "invited", lastLogin: null, driverId: null },
]

export const defaultSettings: AppSettings = {
  company: {
    companyName: "Fleetline Logistics Pvt. Ltd.",
    logoUrl: "",
    registeredAddress: "Plot 14, MIDC Industrial Area, Bhosari, Pune, Maharashtra 411026",
    gstin: "27AABCF1234M1Z5",
    contactEmail: "ops@fleetline.in",
    contactPhone: "+91 20 4567 8900",
    businessHoursStart: "09:00",
    businessHoursEnd: "19:00",
    timezone: "Asia/Kolkata",
    defaultCurrency: "INR",
  },

  users: defaultUsers,
  roles: defaultRoles,

  matching: {
    weights: {
      proximity: 25,
      capacityFit: 20,
      cargoCompatibility: 15,
      certificationMatch: 15,
      costMargin: 15,
      vehicleIdleTime: 5,
      dutyHoursBuffer: 5,
    },
    hardConstraints: {
      blockExpiredDocuments: true,
      blockDutyHourExceeded: true,
      blockCargoMismatch: true,
    },
    recommendationCount: 5,
  },

  notifications: {
    events: [
      {
        key: "requestAssigned",
        label: "New request assigned",
        description: "Sent to the dispatcher/ops team when a new transport request is created.",
        enabled: true,
        channels: ["inApp", "email"],
        template: "New request {{requestId}} from {{clientName}}: {{pickup}} → {{drop}}, pickup {{pickupTime}}.",
        placeholders: ["requestId", "clientName", "pickup", "drop", "pickupTime"],
      },
      {
        key: "driverNotified",
        label: "Driver notified of trip",
        description: "Sent to the driver once a trip is confirmed and assigned to them.",
        enabled: true,
        channels: ["sms", "whatsapp"],
        template: "{{driverName}}, you have a new trip from {{pickup}} to {{drop}} at {{time}}. Vehicle {{vehiclePlate}}.",
        placeholders: ["driverName", "pickup", "drop", "time", "vehiclePlate"],
      },
      {
        key: "clientConfirmed",
        label: "Client notified of confirmation",
        description: "Sent to the client once a vehicle/driver has been confirmed for their request.",
        enabled: true,
        channels: ["email", "whatsapp"],
        template: "Hi {{clientContactName}}, your shipment {{requestId}} is confirmed with {{driverName}} ({{vehiclePlate}}), ETA {{eta}}.",
        placeholders: ["clientContactName", "requestId", "driverName", "vehiclePlate", "eta"],
      },
      {
        key: "tripDelayed",
        label: "Trip delayed alert",
        description: "Sent when a trip's live ETA exceeds the promised delivery window.",
        enabled: true,
        channels: ["inApp", "sms"],
        template: "Trip {{requestId}} is running behind — new ETA {{newEta}}, originally promised {{promisedEta}}.",
        placeholders: ["requestId", "newEta", "promisedEta"],
      },
      {
        key: "documentExpiry",
        label: "Document expiry reminder",
        description: "Sent ahead of a vehicle or driver document's expiry date.",
        enabled: true,
        channels: ["inApp", "email"],
        template: "{{documentType}} for {{entityName}} expires on {{expiryDate}} — {{daysLeft}} day(s) left.",
        placeholders: ["documentType", "entityName", "expiryDate", "daysLeft"],
      },
      {
        key: "dutyHourWarning",
        label: "Duty-hour warning",
        description: "Sent when a driver is approaching their daily/weekly duty-hour limit.",
        enabled: true,
        channels: ["inApp"],
        template: "{{driverName}} is at {{dutyHoursUsed}}h of the {{dutyHoursLimit}}h limit today.",
        placeholders: ["driverName", "dutyHoursUsed", "dutyHoursLimit"],
      },
    ],
    documentExpiryLeadDays: 30,
    dutyHourWarningLeadHours: 1,
  },

  compliance: {
    documentExpiryWarningDays: 30,
    maxDutyHoursPerDay: 10,
    maxDutyHoursPerWeek: 60,
    mandatoryRestHoursAfterDuty: 8,
    delayedSlaMinutes: 30,
  },

  integrations: {
    aiVoice: { provider: "Deepgram Voice API", apiKey: "dg_live_8f3a1c9d7b2e4f60", status: "connected" },
    maps: { provider: "Google Maps Platform", apiKey: "AIzaSyD9x2Kq7mN4p1RtY8vLwE3zQaB6c", status: "connected" },
    smsGateway: { provider: "Twilio", apiKey: "", status: "not_connected" },
  },

  preferences: {
    dateFormat: "dd-mm-yyyy",
    distanceUnit: "km",
    weightUnit: "tons",
    defaultLandingPage: "/dashboard",
    theme: "system",
    language: "en",
  },

  updatedAt: "2026-07-08T09:00:00",
}
