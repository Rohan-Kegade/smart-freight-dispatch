/*
  Warnings:

  - The `employmentType` column on the `Driver` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "Driver" DROP COLUMN "employmentType",
ADD COLUMN     "employmentType" TEXT NOT NULL DEFAULT 'Full-time';

-- DropEnum
DROP TYPE "EmploymentType";
