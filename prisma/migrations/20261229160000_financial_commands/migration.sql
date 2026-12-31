CREATE TABLE "FinancialCommand" (
  "userId" TEXT NOT NULL,
  "commandId" UUID NOT NULL,
  "tradeId" TEXT NOT NULL,
  "requestHash" TEXT NOT NULL,
  "outcome" JSONB NOT NULL,
  CONSTRAINT "FinancialCommand_pkey" PRIMARY KEY ("userId", "commandId"),
  CONSTRAINT "FinancialCommand_tradeId_fkey" FOREIGN KEY ("tradeId")
    REFERENCES "Trade"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "FinancialCommand_tradeId_idx" ON "FinancialCommand" ("tradeId");
