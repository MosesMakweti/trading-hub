-- AlterEnum
ALTER TYPE "PropFirmAccountStatus" ADD VALUE 'SUSPENDED';

-- AlterTable
ALTER TABLE "AccountStage" ADD COLUMN     "firmConfirmedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "PropVariant" ADD COLUMN     "outboundClicks" INTEGER NOT NULL DEFAULT 0;

