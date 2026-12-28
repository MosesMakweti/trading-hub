-- CreateTable
CREATE TABLE "PropWatch" (
    "accountId" TEXT NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 0,
    "evaluated" INTEGER NOT NULL DEFAULT -1,
    "day" TEXT,
    "report" JSONB,
    "alerts" BOOLEAN NOT NULL DEFAULT true,
    "warning" INTEGER NOT NULL DEFAULT 70,
    "critical" INTEGER NOT NULL DEFAULT 90,
    "consistencyVersion" TEXT,
    "evaluatedAt" TIMESTAMP(3),

    CONSTRAINT "PropWatch_pkey" PRIMARY KEY ("accountId")
);

-- CreateTable
CREATE TABLE "PropWatchEvent" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "revision" INTEGER NOT NULL,
    "kind" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PropWatchEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PropWatchEvent_accountId_createdAt_idx" ON "PropWatchEvent"("accountId", "createdAt");

-- AddForeignKey
ALTER TABLE "PropWatch" ADD CONSTRAINT "PropWatch_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "PropFirmAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PropWatchEvent" ADD CONSTRAINT "PropWatchEvent_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "PropFirmAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Source changes and invalidation commit together, including imports and rollbacks.
INSERT INTO "PropWatch" ("accountId") SELECT id FROM "PropFirmAccount";
CREATE FUNCTION prop_watch_change() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
 before_row jsonb := to_jsonb(OLD) - ARRAY['balanceAfter','updatedAt','notes','executionNotes'];
 after_row jsonb := to_jsonb(NEW) - ARRAY['balanceAfter','updatedAt','notes','executionNotes'];
 account_key text;
 version_no int;
BEGIN
 IF before_row IS NOT DISTINCT FROM after_row THEN RETURN NULL; END IF;
 FOR account_key IN SELECT DISTINCT key FROM unnest(ARRAY[before_row->>TG_ARGV[0],after_row->>TG_ARGV[0]]) AS keys(key)
 LOOP
  IF account_key IS NULL OR NOT EXISTS(SELECT 1 FROM "PropFirmAccount" WHERE id=account_key) THEN CONTINUE; END IF;
  INSERT INTO "PropWatch" ("accountId",revision) VALUES(account_key,1)
  ON CONFLICT ("accountId") DO UPDATE SET revision="PropWatch".revision+1 RETURNING revision INTO version_no;
  INSERT INTO "PropWatchEvent"(id,"accountId",revision,kind,payload)
  VALUES(gen_random_uuid()::text,account_key,version_no,TG_TABLE_NAME||':'||TG_OP,
   jsonb_build_object('before',CASE WHEN before_row->>TG_ARGV[0]=account_key THEN before_row END,
                      'after',CASE WHEN after_row->>TG_ARGV[0]=account_key THEN after_row END));
 END LOOP;
 RETURN NULL;
END $$;
CREATE TRIGGER watch_account AFTER INSERT OR UPDATE OF "currentEquity","dailyResetTimezone","dailyResetHour","specificationId",status,"startingBalance" ON "PropFirmAccount" FOR EACH ROW EXECUTE FUNCTION prop_watch_change('id');
CREATE TRIGGER watch_stage AFTER INSERT OR UPDATE OR DELETE ON "AccountStage" FOR EACH ROW EXECUTE FUNCTION prop_watch_change('accountId');
CREATE TRIGGER watch_ledger AFTER INSERT OR UPDATE OF amount,"stageId","occurredAt","eventType" OR DELETE ON "AccountLedgerEntry" FOR EACH ROW EXECUTE FUNCTION prop_watch_change('accountId');
CREATE TRIGGER watch_execution AFTER INSERT OR UPDATE OR DELETE ON "TradeAccountExecution" FOR EACH ROW EXECUTE FUNCTION prop_watch_change('propFirmAccountId');
CREATE TRIGGER watch_import AFTER INSERT OR UPDATE OR DELETE ON "PropFirmImportedTrade" FOR EACH ROW EXECUTE FUNCTION prop_watch_change('accountId');
CREATE TRIGGER immutable_watch_events BEFORE UPDATE OR DELETE ON "PropWatchEvent" FOR EACH ROW EXECUTE FUNCTION protect_prop_history();
