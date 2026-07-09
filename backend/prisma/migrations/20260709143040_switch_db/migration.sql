/*
  Warnings:

  - Added the required column `organizationId` to the `Driver` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organizationId` to the `Vehicle` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "WeightUnit" AS ENUM ('kg', 'tons');

-- CreateEnum
CREATE TYPE "VolumeUnit" AS ENUM ('cbm', 'ft');

-- CreateEnum
CREATE TYPE "CargoCategory" AS ENUM ('Perishable', 'Fragile', 'Hazmat', 'Liquid', 'ODC', 'Standard Dry');

-- CreateEnum
CREATE TYPE "DayOfWeek" AS ENUM ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun');

-- CreateEnum
CREATE TYPE "OrgSize" AS ENUM ('1-10', '11-50', '51-200', '200+');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('trial', 'active', 'past_due', 'cancelled');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('active', 'inactive', 'invited');

-- CreateEnum
CREATE TYPE "DistanceUnit" AS ENUM ('km', 'mi');

-- CreateEnum
CREATE TYPE "Theme" AS ENUM ('light', 'dark', 'system');

-- CreateEnum
CREATE TYPE "ClientType" AS ENUM ('contracted', 'adhoc');

-- CreateEnum
CREATE TYPE "ClientStatus" AS ENUM ('active', 'inactive');

-- CreateEnum
CREATE TYPE "RequestStatus" AS ENUM ('draft', 'pending', 'scheduled', 'inprogress', 'completed', 'cancelled');

-- CreateEnum
CREATE TYPE "RequestPriority" AS ENUM ('standard', 'urgent', 'critical');

-- CreateEnum
CREATE TYPE "DeliveryMode" AS ENUM ('fixed', 'flexible');

-- CreateEnum
CREATE TYPE "RequestFrequency" AS ENUM ('daily', 'weekly', 'custom');

-- CreateEnum
CREATE TYPE "RouteStatus" AS ENUM ('active', 'paused', 'ended');

-- CreateEnum
CREATE TYPE "RecurrencePattern" AS ENUM ('daily', 'weekly', 'custom-days');

-- CreateEnum
CREATE TYPE "RateBasis" AS ENUM ('perTrip', 'perKm');

-- CreateEnum
CREATE TYPE "RouteExceptionType" AS ENUM ('skip', 'substitute-vehicle', 'substitute-driver', 'reschedule');

-- CreateEnum
CREATE TYPE "RouteInstanceStatus" AS ENUM ('scheduled', 'intransit', 'completed', 'delayed', 'cancelled');

-- CreateEnum
CREATE TYPE "TripSourceType" AS ENUM ('request', 'routeInstance');

-- CreateEnum
CREATE TYPE "TripMilestone" AS ENUM ('pickup', 'transit', 'drop', 'delivered');

-- CreateEnum
CREATE TYPE "TripExceptionType" AS ENUM ('delay', 'breakdown', 'unresponsive', 'deviation', 'complaint', 'other');

-- CreateEnum
CREATE TYPE "TripExceptionSeverity" AS ENUM ('warning', 'critical');

-- CreateEnum
CREATE TYPE "TripExceptionStatus" AS ENUM ('open', 'resolved');

-- AlterTable
ALTER TABLE "Driver" ADD COLUMN     "organizationId" TEXT NOT NULL,
ADD COLUMN     "weekHrs" DOUBLE PRECISION[] DEFAULT ARRAY[0, 0, 0, 0, 0, 0, 0]::DOUBLE PRECISION[];

-- AlterTable
ALTER TABLE "Vehicle" ADD COLUMN     "organizationId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "Organization" (
    "id" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "industry" TEXT NOT NULL,
    "size" "OrgSize" NOT NULL,
    "country" TEXT NOT NULL,
    "subscriptionStatus" "SubscriptionStatus" NOT NULL DEFAULT 'trial',
    "plan" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Organization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "status" "UserStatus" NOT NULL DEFAULT 'invited',
    "lastLogin" TIMESTAMP(3),
    "dateFormat" TEXT NOT NULL DEFAULT 'DD/MM/YYYY',
    "distanceUnit" "DistanceUnit" NOT NULL DEFAULT 'km',
    "weightUnit" "WeightUnit" NOT NULL DEFAULT 'kg',
    "defaultLandingPage" TEXT NOT NULL DEFAULT '/dashboard',
    "theme" "Theme" NOT NULL DEFAULT 'system',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Role" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isSystemRole" BOOLEAN NOT NULL DEFAULT false,
    "permissions" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrganizationSettings" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "matching" JSONB NOT NULL,
    "notifications" JSONB NOT NULL,
    "documentExpiryWarningDays" INTEGER NOT NULL,
    "maxDutyHoursPerDay" DOUBLE PRECISION NOT NULL,
    "maxDutyHoursPerWeek" DOUBLE PRECISION NOT NULL,
    "mandatoryRestHoursAfterDuty" DOUBLE PRECISION NOT NULL,
    "delayedSlaMinutes" INTEGER NOT NULL,
    "integrations" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrganizationSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaintenanceRecord" (
    "id" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "type" TEXT NOT NULL,
    "notes" TEXT,
    "cost" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MaintenanceRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeaveRecord" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "rangeStart" TIMESTAMP(3) NOT NULL,
    "rangeEnd" TIMESTAMP(3) NOT NULL,
    "reason" TEXT NOT NULL,
    "current" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeaveRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Client" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "clientType" "ClientType" NOT NULL,
    "status" "ClientStatus" NOT NULL DEFAULT 'active',
    "primaryContactName" TEXT NOT NULL,
    "primaryContactDesignation" TEXT,
    "primaryContactPhone" TEXT NOT NULL,
    "primaryContactEmail" TEXT,
    "billingAddress" TEXT NOT NULL,
    "gstin" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Client_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClientContact" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "designation" TEXT,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClientContact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Contract" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "contractStartDate" TIMESTAMP(3) NOT NULL,
    "contractEndDate" TIMESTAMP(3),
    "creditTermsDays" INTEGER NOT NULL,
    "preferredVehicleTypes" "VehicleType"[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Contract_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RateCardEntry" (
    "id" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "vehicleType" "VehicleType" NOT NULL,
    "zone" TEXT NOT NULL,
    "ratePerKm" DOUBLE PRECISION,
    "flatRate" DOUBLE PRECISION,
    "effectiveFrom" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RateCardEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TransportRequest" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "status" "RequestStatus" NOT NULL DEFAULT 'draft',
    "priority" "RequestPriority" NOT NULL DEFAULT 'standard',
    "clientId" TEXT NOT NULL,
    "clientName" TEXT NOT NULL,
    "contactPerson" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "category" "CargoCategory" NOT NULL,
    "categories" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "cargoDesc" TEXT NOT NULL,
    "specialNotes" TEXT,
    "weight" DOUBLE PRECISION NOT NULL,
    "weightUnit" "WeightUnit" NOT NULL DEFAULT 'kg',
    "volume" DOUBLE PRECISION,
    "volumeUnit" "VolumeUnit" NOT NULL DEFAULT 'cbm',
    "origin" TEXT NOT NULL,
    "dest" TEXT NOT NULL,
    "pickup" TIMESTAMP(3) NOT NULL,
    "deliveryMode" "DeliveryMode" NOT NULL,
    "deliveryWindow" TEXT,
    "deliveryDT" TIMESTAMP(3),
    "vehicleId" TEXT,
    "driverId" TEXT,
    "rate" DOUBLE PRECISION,
    "budget" DOUBLE PRECISION,
    "recurring" BOOLEAN NOT NULL DEFAULT false,
    "frequency" "RequestFrequency",
    "delayed" BOOLEAN NOT NULL DEFAULT false,
    "scheduledRouteInstanceId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TransportRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScheduledRoute" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "routeName" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "status" "RouteStatus" NOT NULL DEFAULT 'active',
    "originAddress" TEXT NOT NULL,
    "originLat" DOUBLE PRECISION NOT NULL,
    "originLng" DOUBLE PRECISION NOT NULL,
    "destAddress" TEXT NOT NULL,
    "destLat" DOUBLE PRECISION NOT NULL,
    "destLng" DOUBLE PRECISION NOT NULL,
    "cargoType" TEXT NOT NULL,
    "cargoCategories" "CargoCategory"[],
    "cargoWeight" DOUBLE PRECISION NOT NULL,
    "cargoWeightUnit" "WeightUnit" NOT NULL DEFAULT 'kg',
    "cargoVolume" DOUBLE PRECISION,
    "cargoVolumeUnit" "VolumeUnit" NOT NULL DEFAULT 'cbm',
    "specialHandlingNotes" TEXT,
    "recurrencePattern" "RecurrencePattern" NOT NULL,
    "daysOfWeek" "DayOfWeek"[],
    "recurrenceStartDate" TIMESTAMP(3) NOT NULL,
    "recurrenceEndDate" TIMESTAMP(3),
    "departureTime" TEXT NOT NULL,
    "estimatedDurationMinutes" INTEGER NOT NULL,
    "defaultVehicleId" TEXT,
    "defaultDriverId" TEXT,
    "fallbackVehicleType" "VehicleType",
    "rateBasis" "RateBasis" NOT NULL,
    "rate" DOUBLE PRECISION NOT NULL,
    "rateIsOverride" BOOLEAN NOT NULL DEFAULT false,
    "generationHorizonDays" INTEGER NOT NULL DEFAULT 14,
    "createdByUserId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScheduledRoute_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RouteException" (
    "id" TEXT NOT NULL,
    "scheduledRouteId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "type" "RouteExceptionType" NOT NULL,
    "substituteVehicleId" TEXT,
    "substituteDriverId" TEXT,
    "newDepartureTime" TIMESTAMP(3),
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RouteException_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RouteInstance" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "scheduledRouteId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "departureTime" TIMESTAMP(3) NOT NULL,
    "estimatedArrival" TIMESTAMP(3) NOT NULL,
    "assignedVehicleId" TEXT,
    "assignedDriverId" TEXT,
    "status" "RouteInstanceStatus" NOT NULL DEFAULT 'scheduled',
    "appliedExceptionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RouteInstance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Trip" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "sourceType" "TripSourceType" NOT NULL,
    "sourceRequestId" TEXT,
    "sourceRouteInstanceId" TEXT,
    "vehicleId" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "milestone" "TripMilestone" NOT NULL DEFAULT 'pickup',
    "plannedEta" TIMESTAMP(3) NOT NULL,
    "currentEta" TIMESTAMP(3) NOT NULL,
    "etaDeltaMin" INTEGER NOT NULL DEFAULT 0,
    "lastUpdateMin" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Trip_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripException" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "type" "TripExceptionType" NOT NULL,
    "severity" "TripExceptionSeverity" NOT NULL,
    "description" TEXT NOT NULL,
    "suggestion" TEXT,
    "raisedMin" INTEGER NOT NULL,
    "status" "TripExceptionStatus" NOT NULL DEFAULT 'open',
    "resolvedMin" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TripException_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MatchDecision" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "transportRequestId" TEXT NOT NULL,
    "chosenVehicleId" TEXT,
    "chosenDriverId" TEXT,
    "scoreSnapshot" JSONB NOT NULL,
    "isOverride" BOOLEAN NOT NULL DEFAULT false,
    "overrideReason" TEXT,
    "decidedByUserId" TEXT NOT NULL,
    "decidedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MatchDecision_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_organizationId_idx" ON "User"("organizationId");

-- CreateIndex
CREATE INDEX "User_roleId_idx" ON "User"("roleId");

-- CreateIndex
CREATE INDEX "Role_organizationId_idx" ON "Role"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "Role_organizationId_name_key" ON "Role"("organizationId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "OrganizationSettings_organizationId_key" ON "OrganizationSettings"("organizationId");

-- CreateIndex
CREATE INDEX "MaintenanceRecord_vehicleId_idx" ON "MaintenanceRecord"("vehicleId");

-- CreateIndex
CREATE INDEX "LeaveRecord_driverId_idx" ON "LeaveRecord"("driverId");

-- CreateIndex
CREATE INDEX "Client_organizationId_idx" ON "Client"("organizationId");

-- CreateIndex
CREATE INDEX "Client_status_idx" ON "Client"("status");

-- CreateIndex
CREATE INDEX "ClientContact_clientId_idx" ON "ClientContact"("clientId");

-- CreateIndex
CREATE UNIQUE INDEX "Contract_clientId_key" ON "Contract"("clientId");

-- CreateIndex
CREATE INDEX "RateCardEntry_contractId_idx" ON "RateCardEntry"("contractId");

-- CreateIndex
CREATE UNIQUE INDEX "TransportRequest_scheduledRouteInstanceId_key" ON "TransportRequest"("scheduledRouteInstanceId");

-- CreateIndex
CREATE INDEX "TransportRequest_organizationId_idx" ON "TransportRequest"("organizationId");

-- CreateIndex
CREATE INDEX "TransportRequest_status_idx" ON "TransportRequest"("status");

-- CreateIndex
CREATE INDEX "TransportRequest_clientId_idx" ON "TransportRequest"("clientId");

-- CreateIndex
CREATE INDEX "TransportRequest_pickup_idx" ON "TransportRequest"("pickup");

-- CreateIndex
CREATE INDEX "ScheduledRoute_organizationId_idx" ON "ScheduledRoute"("organizationId");

-- CreateIndex
CREATE INDEX "ScheduledRoute_clientId_idx" ON "ScheduledRoute"("clientId");

-- CreateIndex
CREATE INDEX "ScheduledRoute_status_idx" ON "ScheduledRoute"("status");

-- CreateIndex
CREATE INDEX "RouteException_scheduledRouteId_idx" ON "RouteException"("scheduledRouteId");

-- CreateIndex
CREATE INDEX "RouteException_date_idx" ON "RouteException"("date");

-- CreateIndex
CREATE INDEX "RouteInstance_organizationId_idx" ON "RouteInstance"("organizationId");

-- CreateIndex
CREATE INDEX "RouteInstance_scheduledRouteId_idx" ON "RouteInstance"("scheduledRouteId");

-- CreateIndex
CREATE INDEX "RouteInstance_date_idx" ON "RouteInstance"("date");

-- CreateIndex
CREATE INDEX "RouteInstance_status_idx" ON "RouteInstance"("status");

-- CreateIndex
CREATE INDEX "Trip_organizationId_idx" ON "Trip"("organizationId");

-- CreateIndex
CREATE INDEX "Trip_sourceRequestId_idx" ON "Trip"("sourceRequestId");

-- CreateIndex
CREATE INDEX "Trip_sourceRouteInstanceId_idx" ON "Trip"("sourceRouteInstanceId");

-- CreateIndex
CREATE INDEX "Trip_vehicleId_idx" ON "Trip"("vehicleId");

-- CreateIndex
CREATE INDEX "Trip_driverId_idx" ON "Trip"("driverId");

-- CreateIndex
CREATE INDEX "Trip_milestone_idx" ON "Trip"("milestone");

-- CreateIndex
CREATE INDEX "TripException_tripId_idx" ON "TripException"("tripId");

-- CreateIndex
CREATE INDEX "TripException_status_idx" ON "TripException"("status");

-- CreateIndex
CREATE INDEX "MatchDecision_organizationId_idx" ON "MatchDecision"("organizationId");

-- CreateIndex
CREATE INDEX "MatchDecision_transportRequestId_idx" ON "MatchDecision"("transportRequestId");

-- CreateIndex
CREATE INDEX "MatchDecision_decidedByUserId_idx" ON "MatchDecision"("decidedByUserId");

-- CreateIndex
CREATE INDEX "Driver_organizationId_idx" ON "Driver"("organizationId");

-- CreateIndex
CREATE INDEX "Vehicle_organizationId_idx" ON "Vehicle"("organizationId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Role" ADD CONSTRAINT "Role_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrganizationSettings" ADD CONSTRAINT "OrganizationSettings_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vehicle" ADD CONSTRAINT "Vehicle_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaintenanceRecord" ADD CONSTRAINT "MaintenanceRecord_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Driver" ADD CONSTRAINT "Driver_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeaveRecord" ADD CONSTRAINT "LeaveRecord_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Client" ADD CONSTRAINT "Client_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientContact" ADD CONSTRAINT "ClientContact_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contract" ADD CONSTRAINT "Contract_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RateCardEntry" ADD CONSTRAINT "RateCardEntry_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransportRequest" ADD CONSTRAINT "TransportRequest_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransportRequest" ADD CONSTRAINT "TransportRequest_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransportRequest" ADD CONSTRAINT "TransportRequest_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransportRequest" ADD CONSTRAINT "TransportRequest_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransportRequest" ADD CONSTRAINT "TransportRequest_scheduledRouteInstanceId_fkey" FOREIGN KEY ("scheduledRouteInstanceId") REFERENCES "RouteInstance"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduledRoute" ADD CONSTRAINT "ScheduledRoute_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduledRoute" ADD CONSTRAINT "ScheduledRoute_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduledRoute" ADD CONSTRAINT "ScheduledRoute_defaultVehicleId_fkey" FOREIGN KEY ("defaultVehicleId") REFERENCES "Vehicle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduledRoute" ADD CONSTRAINT "ScheduledRoute_defaultDriverId_fkey" FOREIGN KEY ("defaultDriverId") REFERENCES "Driver"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduledRoute" ADD CONSTRAINT "ScheduledRoute_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RouteException" ADD CONSTRAINT "RouteException_scheduledRouteId_fkey" FOREIGN KEY ("scheduledRouteId") REFERENCES "ScheduledRoute"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RouteException" ADD CONSTRAINT "RouteException_substituteVehicleId_fkey" FOREIGN KEY ("substituteVehicleId") REFERENCES "Vehicle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RouteException" ADD CONSTRAINT "RouteException_substituteDriverId_fkey" FOREIGN KEY ("substituteDriverId") REFERENCES "Driver"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RouteInstance" ADD CONSTRAINT "RouteInstance_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RouteInstance" ADD CONSTRAINT "RouteInstance_scheduledRouteId_fkey" FOREIGN KEY ("scheduledRouteId") REFERENCES "ScheduledRoute"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RouteInstance" ADD CONSTRAINT "RouteInstance_assignedVehicleId_fkey" FOREIGN KEY ("assignedVehicleId") REFERENCES "Vehicle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RouteInstance" ADD CONSTRAINT "RouteInstance_assignedDriverId_fkey" FOREIGN KEY ("assignedDriverId") REFERENCES "Driver"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RouteInstance" ADD CONSTRAINT "RouteInstance_appliedExceptionId_fkey" FOREIGN KEY ("appliedExceptionId") REFERENCES "RouteException"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_sourceRequestId_fkey" FOREIGN KEY ("sourceRequestId") REFERENCES "TransportRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_sourceRouteInstanceId_fkey" FOREIGN KEY ("sourceRouteInstanceId") REFERENCES "RouteInstance"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripException" ADD CONSTRAINT "TripException_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatchDecision" ADD CONSTRAINT "MatchDecision_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatchDecision" ADD CONSTRAINT "MatchDecision_transportRequestId_fkey" FOREIGN KEY ("transportRequestId") REFERENCES "TransportRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatchDecision" ADD CONSTRAINT "MatchDecision_chosenVehicleId_fkey" FOREIGN KEY ("chosenVehicleId") REFERENCES "Vehicle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatchDecision" ADD CONSTRAINT "MatchDecision_chosenDriverId_fkey" FOREIGN KEY ("chosenDriverId") REFERENCES "Driver"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatchDecision" ADD CONSTRAINT "MatchDecision_decidedByUserId_fkey" FOREIGN KEY ("decidedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
