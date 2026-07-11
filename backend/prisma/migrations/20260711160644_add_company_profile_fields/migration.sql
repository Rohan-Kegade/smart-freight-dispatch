-- AlterTable
ALTER TABLE "Organization" ADD COLUMN     "businessHoursEnd" TEXT,
ADD COLUMN     "businessHoursStart" TEXT,
ADD COLUMN     "contactEmail" TEXT,
ADD COLUMN     "contactPhone" TEXT,
ADD COLUMN     "defaultCurrency" TEXT,
ADD COLUMN     "gstin" TEXT,
ADD COLUMN     "logoUrl" TEXT,
ADD COLUMN     "registeredAddress" TEXT,
ADD COLUMN     "timezone" TEXT;
