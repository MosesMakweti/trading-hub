-- Redesign Phase 3 — timeframe analysis categories (additive, nullable).
ALTER TABLE "StrategyTimeframe" ADD COLUMN "role" TEXT;
ALTER TABLE "StrategyTimeframe" ADD COLUMN "roleLabel" TEXT;
