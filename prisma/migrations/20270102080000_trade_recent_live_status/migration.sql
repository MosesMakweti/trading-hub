-- Desk brief: seek the latest pending review without scanning newer reviewed trades.
-- Run outside a transaction. Partial indexes are maintained in SQL.
CREATE INDEX CONCURRENTLY "Trade_live_status_recent_idx"
ON "Trade" ("userId", "status", "tradeDate" DESC, "executionMinutes" DESC, "id" DESC)
WHERE "deletedAt" IS NULL AND "backtestRunId" IS NULL;
