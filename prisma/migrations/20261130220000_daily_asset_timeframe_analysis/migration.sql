-- Redesign Phase 4 — per-asset strategy analysis board snapshot (additive, nullable).
ALTER TABLE "DailyAssetAnalysis" ADD COLUMN "timeframeAnalysis" JSONB;
