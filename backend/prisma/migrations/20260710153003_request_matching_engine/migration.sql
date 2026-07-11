-- AlterEnum
ALTER TYPE "CargoCategory" ADD VALUE 'Livestock';

-- AlterTable
ALTER TABLE "TransportRequest" ADD COLUMN     "prefDriverName" TEXT,
ADD COLUMN     "prefVehicleType" "VehicleType";
