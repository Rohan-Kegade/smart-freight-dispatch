import type { Prisma } from "@prisma/client"
import { prisma } from "./prisma.js"
import type { HardConstraints, MatchingConfigInput, ComplianceThresholds } from "./matchScoring.js"

/** Prisma's Json input type wants an index signature MatchingConfigInput doesn't have —
 * this is a type-only cast, the runtime value is unchanged. */
function toJsonInput(config: MatchingConfigInput): Prisma.InputJsonValue {
  return config as unknown as Prisma.InputJsonValue
}

// OrganizationSettings' matching/notifications/integrations columns are Json — this is the
// only piece of that model any route reads/writes so far (Settings' other 6 tabs stay
// frontend-only mock). No row is seeded per-org today, so every accessor lazily creates one
// with these defaults (mirrors frontend's lib/mock-data/settings.ts defaultSettings.matching).
const DEFAULT_MATCHING: MatchingConfigInput = {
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
}

const DEFAULT_COMPLIANCE = {
  documentExpiryWarningDays: 30,
  maxDutyHoursPerDay: 10,
  maxDutyHoursPerWeek: 60,
  mandatoryRestHoursAfterDuty: 8,
  delayedSlaMinutes: 30,
}

function isMatchingConfig(value: unknown): value is MatchingConfigInput {
  if (!value || typeof value !== "object") return false
  const v = value as Record<string, unknown>
  return !!v.weights && !!v.hardConstraints && typeof v.recommendationCount === "number"
}

// upsert (not findUnique-then-create) so two concurrent callers for the same org — e.g. the
// candidates route fetching matching config and compliance thresholds in the same Promise.all —
// can't both see "no row" and race each other into a unique-constraint conflict on organizationId.
async function getOrCreateSettingsRow(organizationId: string) {
  return prisma.organizationSettings.upsert({
    where: { organizationId },
    update: {},
    create: {
      organizationId,
      matching: toJsonInput(DEFAULT_MATCHING),
      notifications: {},
      integrations: {},
      ...DEFAULT_COMPLIANCE,
    },
  })
}

export async function getMatchingConfig(organizationId: string): Promise<MatchingConfigInput> {
  const row = await getOrCreateSettingsRow(organizationId)
  return isMatchingConfig(row.matching) ? row.matching : DEFAULT_MATCHING
}

export async function updateMatchingConfig(organizationId: string, patch: Partial<MatchingConfigInput>): Promise<MatchingConfigInput> {
  const current = await getMatchingConfig(organizationId)
  const next: MatchingConfigInput = {
    weights: { ...current.weights, ...(patch.weights ?? {}) },
    hardConstraints: { ...current.hardConstraints, ...(patch.hardConstraints ?? {}) } as HardConstraints,
    recommendationCount: patch.recommendationCount ?? current.recommendationCount,
  }
  await prisma.organizationSettings.update({ where: { organizationId }, data: { matching: toJsonInput(next) } })
  return next
}

export async function getComplianceThresholds(organizationId: string): Promise<ComplianceThresholds> {
  const row = await getOrCreateSettingsRow(organizationId)
  return { maxDutyHoursPerDay: row.maxDutyHoursPerDay, maxDutyHoursPerWeek: row.maxDutyHoursPerWeek }
}
