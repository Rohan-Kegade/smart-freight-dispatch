-- CreateEnum
CREATE TYPE "VehicleType" AS ENUM ('mini', 'flatbed', 'reefer', 'container', 'van');

-- CreateEnum
CREATE TYPE "VehicleStatus" AS ENUM ('idle', 'ontrip', 'maintenance', 'inactive');

-- CreateEnum
CREATE TYPE "Ownership" AS ENUM ('Owned', 'Leased', 'Contracted');

-- CreateEnum
CREATE TYPE "PermitType" AS ENUM ('National', 'State', 'Route');

-- CreateEnum
CREATE TYPE "DriverStatus" AS ENUM ('idle', 'onduty', 'onleave', 'inactive');

-- CreateEnum
CREATE TYPE "EmploymentType" AS ENUM ('Full-time', 'Contract', 'Part-time');

-- CreateEnum
CREATE TYPE "ShiftPreference" AS ENUM ('Day', 'Night', 'Rotating', 'Flexible');

-- CreateTable
CREATE TABLE "Vehicle" (
    "id" TEXT NOT NULL,
    "regNo" TEXT NOT NULL,
    "type" "VehicleType" NOT NULL,
    "status" "VehicleStatus" NOT NULL DEFAULT 'idle',
    "make" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "ownership" "Ownership" NOT NULL DEFAULT 'Owned',
    "maxWeight" DOUBLE PRECISION NOT NULL,
    "maxVolume" DOUBLE PRECISION NOT NULL,
    "length" DOUBLE PRECISION,
    "width" DOUBLE PRECISION,
    "height" DOUBLE PRECISION,
    "cargo" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "tailLift" BOOLEAN NOT NULL DEFAULT false,
    "gps" BOOLEAN NOT NULL DEFAULT true,
    "tempRange" TEXT,
    "location" TEXT NOT NULL,
    "driverId" TEXT,
    "rcExpiry" TIMESTAMP(3),
    "insPolicy" TEXT,
    "insExpiry" TIMESTAMP(3),
    "fitnessExpiry" TIMESTAMP(3),
    "permitType" "PermitType" NOT NULL DEFAULT 'National',
    "permitExpiry" TIMESTAMP(3),
    "pucExpiry" TIMESTAMP(3),
    "lastServiceDate" TIMESTAMP(3),
    "lastOdo" INTEGER,
    "nextServiceDate" TIMESTAMP(3),
    "nextKm" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Vehicle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Driver" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "empId" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "status" "DriverStatus" NOT NULL DEFAULT 'idle',
    "employmentType" "EmploymentType" NOT NULL DEFAULT 'Full-time',
    "depot" TEXT NOT NULL,
    "emergency" TEXT,
    "address" TEXT,
    "doj" TIMESTAMP(3),
    "classes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "licenseNo" TEXT,
    "authority" TEXT,
    "licenseExpiry" TIMESTAMP(3),
    "hazmatExpiry" TIMESTAMP(3),
    "refrigeratedExpiry" TIMESTAMP(3),
    "oversizedExpiry" TIMESTAMP(3),
    "defensiveExpiry" TIMESTAMP(3),
    "dutyToday" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "dutyWeek" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "shiftPref" "ShiftPreference" NOT NULL DEFAULT 'Day',
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Driver_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Vehicle_regNo_key" ON "Vehicle"("regNo");

-- CreateIndex
CREATE INDEX "Vehicle_status_idx" ON "Vehicle"("status");

-- CreateIndex
CREATE INDEX "Vehicle_type_idx" ON "Vehicle"("type");

-- CreateIndex
CREATE UNIQUE INDEX "Driver_empId_key" ON "Driver"("empId");

-- CreateIndex
CREATE INDEX "Driver_status_idx" ON "Driver"("status");

-- AddForeignKey
ALTER TABLE "Vehicle" ADD CONSTRAINT "Vehicle_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE SET NULL ON UPDATE CASCADE;
