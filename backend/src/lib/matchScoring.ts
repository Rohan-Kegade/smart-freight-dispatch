import type { CargoCategory, VehicleType, WeightUnit, VolumeUnit } from "@prisma/client"
import { roadDistanceKm, type LatLng } from "./geocoding.js"

// ---------------------------------------------------------------------------
// Real distance is used when both ends of a leg are geocoded (see lib/geocoding.ts).
// Vehicles/requests created before geocoding existed, or when GOOGLE_MAPS_API_KEY isn't
// configured, carry null lat/lng — these constants are the fallback for that case only.
// ---------------------------------------------------------------------------
const ASSUMED_TRIP_DISTANCE_KM = 150
const DEADHEAD_KM = 25
const DEFAULT_RATE_PER_KM = 65
const DRIVER_HOURLY_RATE = 600
const AVG_SPEED_KMPH = 32
const REEFER_SURCHARGE = 2800
const RECENT_TRIP_WINDOW_DAYS = 30

export interface MatchingWeights {
  proximity: number
  capacityFit: number
  cargoCompatibility: number
  certificationMatch: number
  costMargin: number
  vehicleIdleTime: number
  dutyHoursBuffer: number
}

export interface HardConstraints {
  blockExpiredDocuments: boolean
  blockDutyHourExceeded: boolean
  blockCargoMismatch: boolean
}

export interface MatchingConfigInput {
  weights: MatchingWeights
  hardConstraints: HardConstraints
  recommendationCount: number
}

export interface ComplianceThresholds {
  maxDutyHoursPerDay: number
  maxDutyHoursPerWeek: number
}

export interface RequestForMatching {
  category: CargoCategory
  weight: number
  weightUnit: WeightUnit
  volume: number | null
  volumeUnit: VolumeUnit
  origin: string
  originLat: number | null
  originLng: number | null
  dest: string
  destLat: number | null
  destLng: number | null
  budget: number | null
  rate: number | null
  prefVehicleType: VehicleType | null
  prefDriverName: string | null
}

export interface VehicleForMatching {
  id: string
  regNo: string
  type: VehicleType
  status: string
  maxWeight: number
  maxVolume: number
  cargo: string[]
  tempRange: string | null
  location: string
  locationLat: number | null
  locationLng: number | null
  rcExpiry: Date | null
  insExpiry: Date | null
  fitnessExpiry: Date | null
  permitExpiry: Date | null
  pucExpiry: Date | null
}

export interface DriverForMatching {
  id: string
  name: string
  phone: string
  status: string
  classes: string[]
  rating: number
  dutyToday: number
  dutyWeek: number
  hazmatExpiry: Date | null
  refrigeratedExpiry: Date | null
  oversizedExpiry: Date | null
}

export interface RateCardLookup {
  ratePerKm: number | null
  flatRate: number | null
}

export interface MatchWarning {
  level: "amber" | "red"
  label: string
}

export interface MatchCandidate {
  vehicle: VehicleForMatching
  driver: DriverForMatching
  factors: MatchingWeights
  cost: number
  distanceKm: number
  warnings: MatchWarning[]
}

export interface MatchExclusion {
  id: string
  reason: string
}

export interface ComputeMatchesResult {
  recommendations: MatchCandidate[]
  excluded: MatchExclusion[]
}

// Vehicle.maxWeight/maxVolume are stored directly in tons/cbm (seed data + Vehicle Master UI
// both display them unconverted) — normalize the request's weight/volume to those same units.
function toTons(weight: number, unit: WeightUnit): number {
  return unit === "kg" ? weight / 1000 : weight
}

function toCbm(volume: number, unit: VolumeUnit): number {
  return unit === "ft" ? volume / 35.3147 : volume
}

function clamp(n: number, lo = 0, hi = 100): number {
  return Math.max(lo, Math.min(hi, Math.round(n)))
}

// Text-similarity fallback for legacy/ungeocoded records (no lat/lng on one or both ends).
function locationScoreFromText(vehicleLocation: string, origin: string): number {
  const a = vehicleLocation.trim().toLowerCase()
  const b = origin.trim().toLowerCase()
  if (!a || !b) return 30
  if (a === b) return 100
  if (a.includes(b) || b.includes(a)) return 75
  const aTokens = new Set(a.split(/[\s,]+/).filter(Boolean))
  const bTokens = b.split(/[\s,]+/).filter(Boolean)
  if (bTokens.some((t) => aTokens.has(t))) return 60
  return 30
}

// Same 30–100 range as the text fallback, but driven by actual deadhead distance once both
// ends are geocoded — a real 3km gap now reliably outscores a real 80km one.
function locationScoreFromDistance(distanceKm: number): number {
  if (distanceKm <= 2) return 100
  if (distanceKm <= 10) return 90
  if (distanceKm <= 25) return 75
  if (distanceKm <= 50) return 60
  if (distanceKm <= 100) return 45
  return 30
}

function point(lat: number | null, lng: number | null): LatLng | null {
  return lat != null && lng != null ? { lat, lng } : null
}

/** null category requirement means "no specific certification needed for this cargo". */
function requiredCertField(category: CargoCategory): keyof Pick<DriverForMatching, "hazmatExpiry" | "refrigeratedExpiry" | "oversizedExpiry"> | null {
  if (category === "Hazmat") return "hazmatExpiry"
  if (category === "Perishable") return "refrigeratedExpiry"
  if (category === "ODC") return "oversizedExpiry"
  return null
}

function isExpired(date: Date | null, now: Date): boolean {
  return !date || date.getTime() < now.getTime()
}

// Vehicle.cargo is a free-text tag array (seed data uses "Oversized/ODC", "Standard Dry", etc.)
// that doesn't spell the CargoCategory enum values verbatim — map enum → the tag it corresponds to.
const categoryToCargoTag: Partial<Record<CargoCategory, string>> = {
  Perishable: "Perishable",
  Fragile: "Fragile",
  Hazmat: "Hazmat",
  ODC: "Oversized/ODC",
  StandardDry: "Standard Dry",
  Liquid: "Liquid",
  Livestock: "Livestock",
}

function cargoCompatible(category: CargoCategory, vehicle: VehicleForMatching): "exact" | "generic" | "none" {
  if (category === "Perishable") return vehicle.type === "reefer" ? "exact" : "none"
  const tag = categoryToCargoTag[category]
  if (tag && vehicle.cargo.includes(tag)) return "exact"
  if (category === "Hazmat" || category === "ODC") return "none"
  // Standard Dry / Liquid / Livestock ride fine on general-purpose vehicle types even without an
  // exact tag match — reefer is included here too (chilled liquids/livestock are plausible loads
  // for it), so it's no longer hard-excluded the way a non-cargo-tagged flatbed/container isn't.
  if (["flatbed", "container", "van", "mini", "reefer"].includes(vehicle.type)) return "generic"
  return "none"
}

function documentExpiredForRun(vehicle: VehicleForMatching, now: Date): boolean {
  return [vehicle.rcExpiry, vehicle.insExpiry, vehicle.fitnessExpiry, vehicle.permitExpiry, vehicle.pucExpiry].some((d) => isExpired(d, now))
}

// Vehicle.driverId only reflects who's *currently* driving it — idle vehicles in this fleet
// always have it null, so vehicle and driver are matched independently, then paired. A driver
// still needs the right license class for the vehicle they'd be assigned to.
const HEAVY_VEHICLE_TYPES: VehicleType[] = ["flatbed", "container", "reefer"]

function licenseClassOk(vehicle: VehicleForMatching, driver: DriverForMatching): boolean {
  if (!HEAVY_VEHICLE_TYPES.includes(vehicle.type)) return true
  return driver.classes.includes("HMV")
}

function estimateCost(vehicle: VehicleForMatching, distanceKm: number, rateCard: RateCardLookup | undefined): number {
  const ratePerKm = rateCard?.ratePerKm ?? DEFAULT_RATE_PER_KM
  const flat = rateCard?.flatRate ?? 0
  const hours = distanceKm / AVG_SPEED_KMPH
  const surcharge = vehicle.type === "reefer" ? REEFER_SURCHARGE : 0
  return Math.round(distanceKm * ratePerKm + hours * DRIVER_HOURLY_RATE + flat + surcharge)
}

function weightedScore(factors: MatchingWeights, weights: MatchingWeights): number {
  const total = Object.values(weights).reduce((a, b) => a + b, 0) || 1
  const sum = (Object.keys(factors) as (keyof MatchingWeights)[]).reduce((acc, k) => acc + factors[k] * weights[k], 0)
  return sum / total
}

export function computeMatches(
  request: RequestForMatching,
  vehicles: VehicleForMatching[],
  drivers: DriverForMatching[],
  tripCountByVehicle: Map<string, number>,
  config: MatchingConfigInput,
  thresholds: ComplianceThresholds,
  rateCardByVehicleType: Map<VehicleType, RateCardLookup>,
  now: Date = new Date()
): ComputeMatchesResult {
  const requestWeightTons = toTons(request.weight, request.weightUnit)
  const requestVolumeCbm = request.volume != null ? toCbm(request.volume, request.volumeUnit) : null
  const quoted = request.budget ?? request.rate ?? 0
  const requiredCert = requiredCertField(request.category)
  const excluded: MatchExclusion[] = []

  // ---- Pass 1: vehicle-only hard constraints (capacity, cargo fit, document expiry) ----
  const weightTolerance = 0.98
  const eligibleVehicles = vehicles.filter((vehicle) => {
    if (requestWeightTons > vehicle.maxWeight * (1 / weightTolerance)) {
      excluded.push({ id: vehicle.regNo, reason: `Cargo weight ${requestWeightTons.toFixed(1)}t exceeds vehicle capacity (${vehicle.maxWeight}t)` })
      return false
    }
    if (requestVolumeCbm != null && vehicle.maxVolume > 0 && requestVolumeCbm > vehicle.maxVolume * (1 / weightTolerance)) {
      excluded.push({ id: vehicle.regNo, reason: `Cargo volume ${requestVolumeCbm.toFixed(1)}m³ exceeds vehicle capacity (${vehicle.maxVolume}m³)` })
      return false
    }
    if (cargoCompatible(request.category, vehicle) === "none" && config.hardConstraints.blockCargoMismatch) {
      excluded.push({ id: vehicle.regNo, reason: `Not compatible with ${request.category} cargo requirements` })
      return false
    }
    if (config.hardConstraints.blockExpiredDocuments && documentExpiredForRun(vehicle, now)) {
      excluded.push({ id: vehicle.regNo, reason: "One or more vehicle documents have expired" })
      return false
    }
    return true
  })

  // ---- Pass 2: driver-only hard constraints (cargo certification, duty hours) ----
  const eligibleDrivers = drivers.filter((driver) => {
    if (config.hardConstraints.blockExpiredDocuments && requiredCert && isExpired(driver[requiredCert], now)) {
      excluded.push({ id: driver.name, reason: `No valid ${request.category.toLowerCase()} certification on file` })
      return false
    }
    if (config.hardConstraints.blockDutyHourExceeded && (driver.dutyToday >= thresholds.maxDutyHoursPerDay || driver.dutyWeek >= thresholds.maxDutyHoursPerWeek)) {
      excluded.push({ id: driver.name, reason: "Driver has reached duty-hour limit" })
      return false
    }
    return true
  })

  const scorePair = (vehicle: VehicleForMatching, driver: DriverForMatching) => {
    const sameLocation = vehicle.location.trim().toLowerCase() === request.origin.trim().toLowerCase()
    const vehiclePoint = point(vehicle.locationLat, vehicle.locationLng)
    const originPoint = point(request.originLat, request.originLng)
    const destPoint = point(request.destLat, request.destLng)

    // Deadhead: vehicle's current base to the pickup point. Line-haul: the actual loaded trip,
    // pickup to drop. Both fall back to the flat heuristic independently — a geocoded vehicle
    // paired with an ungeocoded request (or vice versa) still gets a sane number either side.
    const deadheadKm = vehiclePoint && originPoint ? roadDistanceKm(vehiclePoint, originPoint) : sameLocation ? 0 : DEADHEAD_KM
    const lineHaulKm = originPoint && destPoint ? roadDistanceKm(originPoint, destPoint) : ASSUMED_TRIP_DISTANCE_KM
    const distanceKm = deadheadKm + lineHaulKm
    const cost = estimateCost(vehicle, distanceKm, rateCardByVehicleType.get(vehicle.type))

    const compatibility = cargoCompatible(request.category, vehicle)
    const utilization = vehicle.maxWeight > 0 ? requestWeightTons / vehicle.maxWeight : 0
    const marginPct = quoted > 0 ? (quoted - cost) / quoted : 0
    const recentTrips = tripCountByVehicle.get(vehicle.id) ?? 0
    const dayBuffer = thresholds.maxDutyHoursPerDay > 0 ? (thresholds.maxDutyHoursPerDay - driver.dutyToday) / thresholds.maxDutyHoursPerDay : 0
    const weekBuffer = thresholds.maxDutyHoursPerWeek > 0 ? (thresholds.maxDutyHoursPerWeek - driver.dutyWeek) / thresholds.maxDutyHoursPerWeek : 0

    const prefBonus =
      (request.prefVehicleType && request.prefVehicleType === vehicle.type ? 1 : 0) +
      (request.prefDriverName && request.prefDriverName.trim().toLowerCase() === driver.name.trim().toLowerCase() ? 1 : 0)

    const proximityBase =
      vehiclePoint && originPoint ? locationScoreFromDistance(deadheadKm) : locationScoreFromText(vehicle.location, request.origin)

    const factors: MatchingWeights = {
      proximity: clamp(proximityBase + prefBonus * 5),
      capacityFit: clamp(100 - Math.abs(0.85 - utilization) * 120),
      cargoCompatibility: compatibility === "exact" ? 100 : compatibility === "generic" ? 70 : 20,
      certificationMatch: requiredCert ? (isExpired(driver[requiredCert], now) ? 30 : 100) : clamp(60 + driver.rating * 8),
      costMargin: clamp(50 + marginPct * 250),
      vehicleIdleTime: clamp(100 - recentTrips * 20),
      dutyHoursBuffer: clamp(Math.min(dayBuffer, weekBuffer) * 100),
    }

    const warnings: MatchWarning[] = []
    if (driver.dutyWeek >= thresholds.maxDutyHoursPerWeek * 0.9) warnings.push({ level: "amber", label: "Driver nearing weekly duty-hour limit" })
    if (utilization > 0.9) warnings.push({ level: "amber", label: "Capacity near limit — verify load" })
    if (cost > quoted && quoted > 0) warnings.push({ level: "red", label: "Estimated cost exceeds quoted rate" })

    const candidate: MatchCandidate = { vehicle, driver, factors, cost, distanceKm, warnings }
    return { candidate, score: weightedScore(factors, config.weights) }
  }

  // For each eligible vehicle, pair it with its single best-scoring eligible driver — one
  // recommendation card per vehicle, not every vehicle×driver combination.
  const bestPerVehicle: MatchCandidate[] = []
  for (const vehicle of eligibleVehicles) {
    const validDrivers = eligibleDrivers.filter((d) => licenseClassOk(vehicle, d))
    if (validDrivers.length === 0) {
      excluded.push({ id: vehicle.regNo, reason: "No available driver licensed for this vehicle type" })
      continue
    }
    let best: { candidate: MatchCandidate; score: number } | null = null
    for (const driver of validDrivers) {
      const scored = scorePair(vehicle, driver)
      if (!best || scored.score > best.score) best = scored
    }
    if (best) bestPerVehicle.push(best.candidate)
  }

  bestPerVehicle.sort((a, b) => weightedScore(b.factors, config.weights) - weightedScore(a.factors, config.weights))

  return {
    recommendations: bestPerVehicle.slice(0, Math.max(1, config.recommendationCount)),
    excluded: excluded.slice(0, 20),
  }
}

export function recentTripWindowStart(now: Date = new Date()): Date {
  return new Date(now.getTime() - RECENT_TRIP_WINDOW_DAYS * 24 * 60 * 60 * 1000)
}
