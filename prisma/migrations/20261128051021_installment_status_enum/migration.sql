/*
  Warnings:

  - The `status` column on the `installments` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "InstallmentStatus" AS ENUM ('pending', 'paid');

-- AlterTable
ALTER TABLE "installments" DROP COLUMN "status",
ADD COLUMN     "status" "InstallmentStatus" NOT NULL DEFAULT 'pending';
