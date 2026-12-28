-- AlterTable
ALTER TABLE "PropFirmAccount" ADD COLUMN     "acquisition" TEXT NOT NULL DEFAULT 'MANUAL',
ADD COLUMN     "specificationId" TEXT;

-- CreateTable
CREATE TABLE "PropExpense" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "currency" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "notes" TEXT,

    CONSTRAINT "PropExpense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PropActivity" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "previous" DECIMAL(14,2),
    "next" DECIMAL(14,2),
    "difference" DECIMAL(14,2),
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PropActivity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PropExpense_accountId_date_idx" ON "PropExpense"("accountId", "date");

-- CreateIndex
CREATE INDEX "PropActivity_accountId_occurredAt_idx" ON "PropActivity"("accountId", "occurredAt");

-- CreateIndex
CREATE INDEX "PropFirmAccount_specificationId_idx" ON "PropFirmAccount"("specificationId");

-- AddForeignKey
ALTER TABLE "PropFirmAccount" ADD CONSTRAINT "PropFirmAccount_specificationId_fkey" FOREIGN KEY ("specificationId") REFERENCES "PropSpecification"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PropExpense" ADD CONSTRAINT "PropExpense_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "PropFirmAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PropActivity" ADD CONSTRAINT "PropActivity_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "PropFirmAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PropFirmAccount" ADD CHECK ("acquisition" IN ('MANUAL','VIRTUAL','PURCHASED'));
ALTER TABLE "PropExpense" ADD CHECK (amount>=0 AND currency ~ '^[A-Z]{3}$');
CREATE FUNCTION protect_prop_history() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' AND NOT EXISTS (SELECT 1 FROM "PropFirmAccount" WHERE id=OLD."accountId") THEN RETURN OLD; END IF;
 RAISE EXCEPTION 'Account activity is append only';
END $$;
CREATE TRIGGER immutable_activity BEFORE UPDATE OR DELETE ON "PropActivity" FOR EACH ROW EXECUTE FUNCTION protect_prop_history();
