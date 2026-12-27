-- Shared read-only reference data. Preserve legacy IDs and every trader-owned row.
CREATE TABLE "PropCatalogue" (
  slug text PRIMARY KEY REFERENCES "PropFirmDirectoryEntry"(slug) ON DELETE RESTRICT ON UPDATE RESTRICT,
  brand jsonb NOT NULL CHECK (jsonb_typeof(brand)='object'),
  "checkedAt" timestamp(3), "affiliateUrl" text, offer jsonb
);
CREATE TABLE "PropMarket" (
  id text PRIMARY KEY,
  "firmSlug" text NOT NULL REFERENCES "PropCatalogue"(slug) ON DELETE RESTRICT ON UPDATE RESTRICT,
  market "MarketCategory" NOT NULL
);
CREATE UNIQUE INDEX "PropMarket_firmSlug_market_key" ON "PropMarket"("firmSlug",market);
CREATE TABLE "PropProduct" (
  id text PRIMARY KEY,
  "marketId" text NOT NULL REFERENCES "PropMarket"(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  name text NOT NULL, "affiliateUrl" text
);
CREATE UNIQUE INDEX "PropProduct_marketId_name_key" ON "PropProduct"("marketId",name);
CREATE TABLE "PropVariant" (
  id text PRIMARY KEY,
  "productId" text NOT NULL REFERENCES "PropProduct"(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  size integer NOT NULL CHECK(size>0), currency text NOT NULL CHECK(currency ~ '^[A-Z]{3}$'),
  "affiliateUrl" text, "retiredAt" timestamp(3)
);
CREATE UNIQUE INDEX "PropVariant_productId_size_currency_key" ON "PropVariant"("productId",size,currency);
CREATE TABLE "PropSpecification" (
  id text PRIMARY KEY,
  "variantId" text NOT NULL REFERENCES "PropVariant"(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  revision integer NOT NULL CHECK(revision>0),
  "verifiedAt" timestamp(3), "effectiveAt" timestamp(3),
  snapshot jsonb NOT NULL CHECK(jsonb_typeof(snapshot)='object' AND snapshot ?& ARRAY['sources','phases','kind']
    AND jsonb_typeof(snapshot->'sources')='array' AND jsonb_array_length(snapshot->'sources')>0
    AND jsonb_typeof(snapshot->'phases')='array')
);
CREATE UNIQUE INDEX "PropSpecification_variantId_revision_key" ON "PropSpecification"("variantId",revision);
CREATE INDEX "PropSpecification_variantId_verifiedAt_idx" ON "PropSpecification"("variantId","verifiedAt");
CREATE FUNCTION guard_prop_specification() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD."verifiedAt" IS NOT NULL THEN
    RAISE EXCEPTION 'Append a new revision instead of changing verified terms';
  END IF;
  IF TG_OP='DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER immutable_prop_terms BEFORE UPDATE OR DELETE ON "PropSpecification"
  FOR EACH ROW EXECUTE FUNCTION guard_prop_specification();

DO $seed$
DECLARE
  f jsonb; p jsonb; v jsonb; mid text; pid text; vid text;
  reviewed timestamp := '2026-12-27';
  library jsonb := $library$
[
  {
    "companyName": "FundedNext",
    "slug": "fundednext",
    "markets": [
      "CFD"
    ],
    "website": "https://fundednext.com",
    "logoUrl": "/prop-firm-logos/fundednext.png",
    "sortOrder": 2,
    "checked": true,
    "models": [
      {
        "name": "Stellar 2-Step",
        "market": "CFD",
        "variants": [
          {
            "size": 6000,
            "spec": {
              "name": "Stellar 2-Step",
              "market": "CFD",
              "size": 6000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-2-step",
                "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 59.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "method": "Static",
              "minimum": "5 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:100 / 1:25 / 1:25 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Every 14 days after the first cycle on the 21-day option",
              "first": "21 days from activation on the 21-day option",
              "refund": "First reward on standard plan",
              "prohibited": "Platform manipulation and latency exploitation",
              "fundedNews": "40% of qualifying news profits within ±5 minutes of correlated high-impact events",
              "billing": "One-time",
              "rules": [
                {
                  "phase": "Funded",
                  "label": "Maximum loss",
                  "value": "10% of initial balance",
                  "status": "verified",
                  "source": "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                  "verified": "2026-12-27",
                  "method": "Static",
                  "dynamic": false
                },
                {
                  "phase": "Funded",
                  "label": "Daily loss",
                  "value": "5%",
                  "status": "verified",
                  "source": "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                  "verified": "2026-12-27",
                  "basis": "Initial balance",
                  "reset": "00:00 server time",
                  "openPositions": true
                }
              ]
            }
          },
          {
            "size": 15000,
            "spec": {
              "name": "Stellar 2-Step",
              "market": "CFD",
              "size": 15000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-2-step",
                "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 119.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "method": "Static",
              "minimum": "5 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:100 / 1:25 / 1:25 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Every 14 days after the first cycle on the 21-day option",
              "first": "21 days from activation on the 21-day option",
              "refund": "First reward on standard plan",
              "prohibited": "Platform manipulation and latency exploitation",
              "fundedNews": "40% of qualifying news profits within ±5 minutes of correlated high-impact events",
              "billing": "One-time",
              "rules": [
                {
                  "phase": "Funded",
                  "label": "Maximum loss",
                  "value": "10% of initial balance",
                  "status": "verified",
                  "source": "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                  "verified": "2026-12-27",
                  "method": "Static",
                  "dynamic": false
                },
                {
                  "phase": "Funded",
                  "label": "Daily loss",
                  "value": "5%",
                  "status": "verified",
                  "source": "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                  "verified": "2026-12-27",
                  "basis": "Initial balance",
                  "reset": "00:00 server time",
                  "openPositions": true
                }
              ]
            }
          },
          {
            "size": 25000,
            "spec": {
              "name": "Stellar 2-Step",
              "market": "CFD",
              "size": 25000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-2-step",
                "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 199.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "method": "Static",
              "minimum": "5 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:100 / 1:25 / 1:25 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Every 14 days after the first cycle on the 21-day option",
              "first": "21 days from activation on the 21-day option",
              "refund": "First reward on standard plan",
              "prohibited": "Platform manipulation and latency exploitation",
              "fundedNews": "40% of qualifying news profits within ±5 minutes of correlated high-impact events",
              "billing": "One-time",
              "rules": [
                {
                  "phase": "Funded",
                  "label": "Maximum loss",
                  "value": "10% of initial balance",
                  "status": "verified",
                  "source": "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                  "verified": "2026-12-27",
                  "method": "Static",
                  "dynamic": false
                },
                {
                  "phase": "Funded",
                  "label": "Daily loss",
                  "value": "5%",
                  "status": "verified",
                  "source": "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                  "verified": "2026-12-27",
                  "basis": "Initial balance",
                  "reset": "00:00 server time",
                  "openPositions": true
                }
              ]
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "Stellar 2-Step",
              "market": "CFD",
              "size": 50000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-2-step",
                "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 299.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "method": "Static",
              "minimum": "5 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:100 / 1:25 / 1:25 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Every 14 days after the first cycle on the 21-day option",
              "first": "21 days from activation on the 21-day option",
              "refund": "First reward on standard plan",
              "prohibited": "Platform manipulation and latency exploitation",
              "fundedNews": "40% of qualifying news profits within ±5 minutes of correlated high-impact events",
              "billing": "One-time",
              "rules": [
                {
                  "phase": "Funded",
                  "label": "Maximum loss",
                  "value": "10% of initial balance",
                  "status": "verified",
                  "source": "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                  "verified": "2026-12-27",
                  "method": "Static",
                  "dynamic": false
                },
                {
                  "phase": "Funded",
                  "label": "Daily loss",
                  "value": "5%",
                  "status": "verified",
                  "source": "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                  "verified": "2026-12-27",
                  "basis": "Initial balance",
                  "reset": "00:00 server time",
                  "openPositions": true
                }
              ]
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "Stellar 2-Step",
              "market": "CFD",
              "size": 100000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-2-step",
                "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 549.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "method": "Static",
              "minimum": "5 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:100 / 1:25 / 1:25 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Every 14 days after the first cycle on the 21-day option",
              "first": "21 days from activation on the 21-day option",
              "refund": "First reward on standard plan",
              "prohibited": "Platform manipulation and latency exploitation",
              "fundedNews": "40% of qualifying news profits within ±5 minutes of correlated high-impact events",
              "billing": "One-time",
              "rules": [
                {
                  "phase": "Funded",
                  "label": "Maximum loss",
                  "value": "10% of initial balance",
                  "status": "verified",
                  "source": "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                  "verified": "2026-12-27",
                  "method": "Static",
                  "dynamic": false
                },
                {
                  "phase": "Funded",
                  "label": "Daily loss",
                  "value": "5%",
                  "status": "verified",
                  "source": "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                  "verified": "2026-12-27",
                  "basis": "Initial balance",
                  "reset": "00:00 server time",
                  "openPositions": true
                }
              ]
            }
          },
          {
            "size": 200000,
            "spec": {
              "name": "Stellar 2-Step",
              "market": "CFD",
              "size": 200000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-2-step",
                "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 1099.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "method": "Static",
              "minimum": "5 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:100 / 1:25 / 1:25 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Every 14 days after the first cycle on the 21-day option",
              "first": "21 days from activation on the 21-day option",
              "refund": "First reward on standard plan",
              "prohibited": "Platform manipulation and latency exploitation",
              "fundedNews": "40% of qualifying news profits within ±5 minutes of correlated high-impact events",
              "billing": "One-time",
              "note": "Product page lists $1,099.99. The help article lists approximately $999.99. Confirm at checkout.",
              "rules": [
                {
                  "phase": "Funded",
                  "label": "Maximum loss",
                  "value": "10% of initial balance",
                  "status": "verified",
                  "source": "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                  "verified": "2026-12-27",
                  "method": "Static",
                  "dynamic": false
                },
                {
                  "phase": "Funded",
                  "label": "Daily loss",
                  "value": "5%",
                  "status": "verified",
                  "source": "https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge",
                  "verified": "2026-12-27",
                  "basis": "Initial balance",
                  "reset": "00:00 server time",
                  "openPositions": true
                }
              ]
            }
          }
        ]
      },
      {
        "name": "Stellar 1-Step",
        "market": "CFD",
        "variants": [
          {
            "size": 6000,
            "spec": {
              "name": "Stellar 1-Step",
              "market": "CFD",
              "size": 6000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-1-step",
                "https://help.fundednext.com/en/articles/17252927-stellar-1-step-account",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 65.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                }
              ],
              "daily": "3%",
              "maximum": "6%",
              "method": "Static",
              "minimum": "2 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:30 / 1:10 / 1:15 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Every 5 business days",
              "billing": "One-time"
            }
          },
          {
            "size": 15000,
            "spec": {
              "name": "Stellar 1-Step",
              "market": "CFD",
              "size": 15000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-1-step",
                "https://help.fundednext.com/en/articles/17252927-stellar-1-step-account",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 129.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                }
              ],
              "daily": "3%",
              "maximum": "6%",
              "method": "Static",
              "minimum": "2 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:30 / 1:10 / 1:15 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Every 5 business days",
              "billing": "One-time"
            }
          },
          {
            "size": 25000,
            "spec": {
              "name": "Stellar 1-Step",
              "market": "CFD",
              "size": 25000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-1-step",
                "https://help.fundednext.com/en/articles/17252927-stellar-1-step-account",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 219.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                }
              ],
              "daily": "3%",
              "maximum": "6%",
              "method": "Static",
              "minimum": "2 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:30 / 1:10 / 1:15 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Every 5 business days",
              "billing": "One-time"
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "Stellar 1-Step",
              "market": "CFD",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-1-step",
                "https://help.fundednext.com/en/articles/17252927-stellar-1-step-account",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 329.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                }
              ],
              "daily": "3%",
              "maximum": "6%",
              "method": "Static",
              "minimum": "2 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:30 / 1:10 / 1:15 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Every 5 business days",
              "billing": "One-time"
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "Stellar 1-Step",
              "market": "CFD",
              "size": 100000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-1-step",
                "https://help.fundednext.com/en/articles/17252927-stellar-1-step-account",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 569.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                }
              ],
              "daily": "3%",
              "maximum": "6%",
              "method": "Static",
              "minimum": "2 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:30 / 1:10 / 1:15 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Every 5 business days",
              "billing": "One-time"
            }
          },
          {
            "size": 200000,
            "spec": {
              "name": "Stellar 1-Step",
              "market": "CFD",
              "size": 200000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-1-step",
                "https://help.fundednext.com/en/articles/17252927-stellar-1-step-account",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 1099.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                }
              ],
              "daily": "3%",
              "maximum": "6%",
              "method": "Static",
              "minimum": "2 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:30 / 1:10 / 1:15 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Every 5 business days",
              "billing": "One-time"
            }
          }
        ]
      },
      {
        "name": "Stellar Lite",
        "market": "CFD",
        "variants": [
          {
            "size": 5000,
            "spec": {
              "name": "Stellar Lite",
              "market": "CFD",
              "size": 5000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-lite",
                "https://help.fundednext.com/en/articles/17253939-stellar-lite-account",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 32.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                },
                {
                  "name": "Phase 2",
                  "target": "4%"
                }
              ],
              "daily": "4%",
              "maximum": "8%",
              "method": "Static",
              "minimum": "2 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:100 / 1:25 / 1:25 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Checkout dependent. 10 business days on the 10-day cycle",
              "billing": "One-time"
            }
          },
          {
            "size": 10000,
            "spec": {
              "name": "Stellar Lite",
              "market": "CFD",
              "size": 10000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-lite",
                "https://help.fundednext.com/en/articles/17253939-stellar-lite-account",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 59.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                },
                {
                  "name": "Phase 2",
                  "target": "4%"
                }
              ],
              "daily": "4%",
              "maximum": "8%",
              "method": "Static",
              "minimum": "2 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:100 / 1:25 / 1:25 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Checkout dependent. 10 business days on the 10-day cycle",
              "billing": "One-time"
            }
          },
          {
            "size": 25000,
            "spec": {
              "name": "Stellar Lite",
              "market": "CFD",
              "size": 25000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-lite",
                "https://help.fundednext.com/en/articles/17253939-stellar-lite-account",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 139.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                },
                {
                  "name": "Phase 2",
                  "target": "4%"
                }
              ],
              "daily": "4%",
              "maximum": "8%",
              "method": "Static",
              "minimum": "2 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:100 / 1:25 / 1:25 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Checkout dependent. 10 business days on the 10-day cycle",
              "billing": "One-time"
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "Stellar Lite",
              "market": "CFD",
              "size": 50000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-lite",
                "https://help.fundednext.com/en/articles/17253939-stellar-lite-account",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 229.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                },
                {
                  "name": "Phase 2",
                  "target": "4%"
                }
              ],
              "daily": "4%",
              "maximum": "8%",
              "method": "Static",
              "minimum": "2 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:100 / 1:25 / 1:25 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Checkout dependent. 10 business days on the 10-day cycle",
              "billing": "One-time"
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "Stellar Lite",
              "market": "CFD",
              "size": 100000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-lite",
                "https://help.fundednext.com/en/articles/17253939-stellar-lite-account",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 399.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                },
                {
                  "name": "Phase 2",
                  "target": "4%"
                }
              ],
              "daily": "4%",
              "maximum": "8%",
              "method": "Static",
              "minimum": "2 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:100 / 1:25 / 1:25 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Checkout dependent. 10 business days on the 10-day cycle",
              "billing": "One-time"
            }
          },
          {
            "size": 200000,
            "spec": {
              "name": "Stellar Lite",
              "market": "CFD",
              "size": 200000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://fundednext.com/cfds/stellar-lite",
                "https://help.fundednext.com/en/articles/17253939-stellar-lite-account",
                "https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 798.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                },
                {
                  "name": "Phase 2",
                  "target": "4%"
                }
              ],
              "daily": "4%",
              "maximum": "8%",
              "method": "Static",
              "minimum": "2 days per phase",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:100 / 1:25 / 1:25 · Crypto 1:1 · Stocks 1:2",
              "news": "Allowed during evaluation",
              "basis": "Initial balance • daily realised and floating P&L including costs",
              "reset": "00:00 server time",
              "openPositions": true,
              "split": "80% starting share",
              "frequency": "Checkout dependent. 10 business days on the 10-day cycle",
              "billing": "One-time"
            }
          }
        ]
      },
      {
        "name": "Stellar Instant",
        "market": "CFD",
        "variants": [
          {
            "size": 2000,
            "spec": {
              "name": "Stellar Instant",
              "market": "CFD",
              "size": 2000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://fundednext.com/cfds/stellar-instant",
                "https://help.fundednext.com/en/articles/17253243-stellar-instant-account",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 59.99,
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ],
              "daily": "None",
              "maximum": "6%",
              "method": "Trailing",
              "minimum": "None",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:30 / 1:5 / 1:7.5 · Crypto 1:1 · Stocks 1:2",
              "split": "70% tiers 1–2, 80% thereafter",
              "frequency": "On demand subject to eligibility",
              "consistency": "None",
              "billing": "One-time"
            }
          },
          {
            "size": 5000,
            "spec": {
              "name": "Stellar Instant",
              "market": "CFD",
              "size": 5000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://fundednext.com/cfds/stellar-instant",
                "https://help.fundednext.com/en/articles/17253243-stellar-instant-account",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 149.99,
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ],
              "daily": "None",
              "maximum": "6%",
              "method": "Trailing",
              "minimum": "None",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:30 / 1:5 / 1:7.5 · Crypto 1:1 · Stocks 1:2",
              "split": "70% tiers 1–2, 80% thereafter",
              "frequency": "On demand subject to eligibility",
              "consistency": "None",
              "billing": "One-time"
            }
          },
          {
            "size": 10000,
            "spec": {
              "name": "Stellar Instant",
              "market": "CFD",
              "size": 10000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://fundednext.com/cfds/stellar-instant",
                "https://help.fundednext.com/en/articles/17253243-stellar-instant-account",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 299.99,
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ],
              "daily": "None",
              "maximum": "6%",
              "method": "Trailing",
              "minimum": "None",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:30 / 1:5 / 1:7.5 · Crypto 1:1 · Stocks 1:2",
              "split": "70% tiers 1–2, 80% thereafter",
              "frequency": "On demand subject to eligibility",
              "consistency": "None",
              "billing": "One-time"
            }
          },
          {
            "size": 20000,
            "spec": {
              "name": "Stellar Instant",
              "market": "CFD",
              "size": 20000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://fundednext.com/cfds/stellar-instant",
                "https://help.fundednext.com/en/articles/17253243-stellar-instant-account",
                "https://fundednext.com/trading-platforms"
              ],
              "price": 599.99,
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ],
              "daily": "None",
              "maximum": "6%",
              "method": "Trailing",
              "minimum": "None",
              "period": "Unlimited",
              "weekend": "Allowed",
              "platforms": "MT4, MT5, cTrader, Match-Trader • check regional availability",
              "addons": "EA / VPS subject to eligibility",
              "leverage": "FX / Indices / Commodities: 1:30 / 1:5 / 1:7.5 · Crypto 1:1 · Stocks 1:2",
              "split": "70% tiers 1–2, 80% thereafter",
              "frequency": "On demand subject to eligibility",
              "consistency": "None",
              "billing": "One-time"
            }
          }
        ]
      },
      {
        "name": "Flex",
        "market": "FUTURES",
        "variants": [
          {
            "size": 50000,
            "spec": {
              "name": "Flex",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://fundednext.com/futures/flex"
              ],
              "price": 141.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$2,500"
                }
              ],
              "daily": "None",
              "maximum": "$1,500",
              "method": "End-of-day trailing",
              "contracts": "3 mini / 30 micro",
              "news": "Allowed",
              "consistency": "40%",
              "period": "Unlimited",
              "billing": "One-time"
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "Flex",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://fundednext.com/futures/flex"
              ],
              "price": 273.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$5,000"
                }
              ],
              "daily": "None",
              "maximum": "$2,500",
              "method": "End-of-day trailing",
              "contracts": "5 mini / 50 micro",
              "news": "Allowed",
              "consistency": "40%",
              "period": "Unlimited",
              "billing": "One-time"
            }
          },
          {
            "size": 150000,
            "spec": {
              "name": "Flex",
              "market": "FUTURES",
              "size": 150000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://fundednext.com/futures/flex"
              ],
              "price": 490.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$8,000"
                }
              ],
              "daily": "None",
              "maximum": "$4,000",
              "method": "End-of-day trailing",
              "contracts": "8 mini / 80 micro",
              "news": "Allowed",
              "consistency": "40%",
              "period": "Unlimited",
              "billing": "One-time"
            }
          }
        ]
      },
      {
        "name": "Rapid Pro",
        "market": "FUTURES",
        "variants": [
          {
            "size": 25000,
            "spec": {
              "name": "Rapid Pro",
              "market": "FUTURES",
              "size": 25000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://fundednext.com/futures/rapid"
              ],
              "price": 99.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$1,500"
                }
              ],
              "daily": "None",
              "maximum": "$1,000",
              "method": "End-of-day trailing",
              "contracts": "2 mini / 20 micro",
              "minimum": "1 day",
              "consistency": "None",
              "news": "Allowed",
              "billing": "One-time"
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "Rapid Pro",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://fundednext.com/futures/rapid"
              ],
              "price": 199.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$3,000"
                }
              ],
              "daily": "None",
              "maximum": "$2,000",
              "method": "End-of-day trailing",
              "contracts": "4 mini / 40 micro",
              "minimum": "1 day",
              "consistency": "None",
              "news": "Allowed",
              "billing": "One-time"
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "Rapid Pro",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://fundednext.com/futures/rapid"
              ],
              "price": 279.99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$5,000"
                }
              ],
              "daily": "None",
              "maximum": "$2,500",
              "method": "End-of-day trailing",
              "contracts": "6 mini / 60 micro",
              "minimum": "1 day",
              "consistency": "None",
              "news": "Allowed",
              "billing": "One-time"
            }
          }
        ]
      },
      {
        "name": "Rapid Daily",
        "market": "FUTURES",
        "variants": [
          {
            "size": 25000,
            "spec": {
              "name": "Rapid Daily",
              "market": "FUTURES",
              "size": 25000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://fundednext.com/futures/rapid"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$1,500"
                }
              ],
              "daily": "$500",
              "maximum": "$1,000",
              "method": "End-of-day trailing",
              "contracts": "2 mini / 20 micro",
              "minimum": "1 day",
              "consistency": "None",
              "news": "Allowed",
              "billing": "One-time"
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "Rapid Daily",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://fundednext.com/futures/rapid"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$3,000"
                }
              ],
              "daily": "$1,000",
              "maximum": "$2,000",
              "method": "End-of-day trailing",
              "contracts": "4 mini / 40 micro",
              "minimum": "1 day",
              "consistency": "None",
              "news": "Allowed",
              "billing": "One-time"
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "Rapid Daily",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://fundednext.com/futures/rapid"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$5,000"
                }
              ],
              "daily": "$1,250",
              "maximum": "$2,500",
              "method": "End-of-day trailing",
              "contracts": "6 mini / 60 micro",
              "minimum": "1 day",
              "consistency": "None",
              "news": "Allowed",
              "billing": "One-time"
            }
          }
        ]
      },
      {
        "name": "Direct",
        "market": "FUTURES",
        "variants": [
          {
            "size": 50000,
            "spec": {
              "name": "Direct",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://fundednext.com/futures/direct"
              ],
              "price": 249.99,
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ],
              "daily": "$1,000",
              "maximum": "$2,000",
              "method": "End-of-day trailing • perpetual",
              "contracts": "3 mini / 30 micro",
              "split": "90%",
              "consistency": "20%",
              "note": "Daily loss is a soft breach.",
              "billing": "One-time"
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "Direct",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://fundednext.com/futures/direct"
              ],
              "price": 516.99,
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ],
              "daily": "$2,000",
              "maximum": "$3,500",
              "method": "End-of-day trailing • perpetual",
              "contracts": "6 mini / 60 micro",
              "split": "90%",
              "consistency": "20%",
              "note": "Daily loss is a soft breach.",
              "billing": "One-time"
            }
          },
          {
            "size": 150000,
            "spec": {
              "name": "Direct",
              "market": "FUTURES",
              "size": 150000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://fundednext.com/futures/direct"
              ],
              "price": 666.99,
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ],
              "daily": "$3,000",
              "maximum": "$5,000",
              "method": "End-of-day trailing • perpetual",
              "contracts": "8 mini / 80 micro",
              "split": "90%",
              "consistency": "20%",
              "note": "Daily loss is a soft breach.",
              "billing": "One-time"
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#7644ee",
      "secondary": "#151822",
      "accent": "#cdbfff",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "orbit",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "path": "/prop-firm-logos/fundednext.png",
          "format": "png",
          "source": "https://fundednext.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "FTMO",
    "slug": "ftmo",
    "markets": [
      "CFD"
    ],
    "website": "https://ftmo.com",
    "logoUrl": "/prop-firm-logos/ftmo.png",
    "sortOrder": 0,
    "checked": true,
    "models": [
      {
        "name": "FTMO Challenge: 1-Step",
        "market": "CFD",
        "variants": [
          {
            "size": 10000,
            "spec": {
              "name": "FTMO Challenge: 1-Step",
              "market": "CFD",
              "size": 10000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://ftmo.com/en/1-step-challenge/",
                "https://ftmo.com/en/trading-objectives/",
                "https://ftmo.com/en/how-it-works/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                }
              ],
              "daily": "3%",
              "maximum": "10%",
              "method": "End-of-day trailing",
              "period": "Unlimited",
              "reset": "00:00 CE(S)T",
              "basis": "Midnight balance less daily allowance on initial simulated capital",
              "openPositions": true,
              "consistency": "50% best day • check applicable rule version",
              "note": "Standard conditions. Optional checkout configurations can change limits."
            }
          },
          {
            "size": 25000,
            "spec": {
              "name": "FTMO Challenge: 1-Step",
              "market": "CFD",
              "size": 25000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://ftmo.com/en/1-step-challenge/",
                "https://ftmo.com/en/trading-objectives/",
                "https://ftmo.com/en/how-it-works/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                }
              ],
              "daily": "3%",
              "maximum": "10%",
              "method": "End-of-day trailing",
              "period": "Unlimited",
              "reset": "00:00 CE(S)T",
              "basis": "Midnight balance less daily allowance on initial simulated capital",
              "openPositions": true,
              "consistency": "50% best day • check applicable rule version",
              "note": "Standard conditions. Optional checkout configurations can change limits."
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "FTMO Challenge: 1-Step",
              "market": "CFD",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://ftmo.com/en/1-step-challenge/",
                "https://ftmo.com/en/trading-objectives/",
                "https://ftmo.com/en/how-it-works/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                }
              ],
              "daily": "3%",
              "maximum": "10%",
              "method": "End-of-day trailing",
              "period": "Unlimited",
              "reset": "00:00 CE(S)T",
              "basis": "Midnight balance less daily allowance on initial simulated capital",
              "openPositions": true,
              "consistency": "50% best day • check applicable rule version",
              "note": "Standard conditions. Optional checkout configurations can change limits."
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "FTMO Challenge: 1-Step",
              "market": "CFD",
              "size": 100000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://ftmo.com/en/1-step-challenge/",
                "https://ftmo.com/en/trading-objectives/",
                "https://ftmo.com/en/how-it-works/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                }
              ],
              "daily": "3%",
              "maximum": "10%",
              "method": "End-of-day trailing",
              "period": "Unlimited",
              "reset": "00:00 CE(S)T",
              "basis": "Midnight balance less daily allowance on initial simulated capital",
              "openPositions": true,
              "consistency": "50% best day • check applicable rule version",
              "note": "Standard conditions. Optional checkout configurations can change limits."
            }
          },
          {
            "size": 200000,
            "spec": {
              "name": "FTMO Challenge: 1-Step",
              "market": "CFD",
              "size": 200000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://ftmo.com/en/1-step-challenge/",
                "https://ftmo.com/en/trading-objectives/",
                "https://ftmo.com/en/how-it-works/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                }
              ],
              "daily": "3%",
              "maximum": "10%",
              "method": "End-of-day trailing",
              "period": "Unlimited",
              "reset": "00:00 CE(S)T",
              "basis": "Midnight balance less daily allowance on initial simulated capital",
              "openPositions": true,
              "consistency": "50% best day • check applicable rule version",
              "note": "Standard conditions. Optional checkout configurations can change limits."
            }
          }
        ]
      },
      {
        "name": "FTMO Challenge: 2-Step",
        "market": "CFD",
        "variants": [
          {
            "size": 10000,
            "spec": {
              "name": "FTMO Challenge: 2-Step",
              "market": "CFD",
              "size": 10000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://ftmo.com/en/2-step-challenge/",
                "https://ftmo.com/en/trading-objectives/",
                "https://ftmo.com/en/how-it-works/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "method": "Static",
              "minimum": "4 days per phase",
              "period": "Unlimited",
              "reset": "00:00 CE(S)T",
              "basis": "Midnight balance less daily allowance on initial simulated capital",
              "openPositions": true,
              "note": "Standard conditions. Optional checkout configurations can change limits."
            }
          },
          {
            "size": 25000,
            "spec": {
              "name": "FTMO Challenge: 2-Step",
              "market": "CFD",
              "size": 25000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://ftmo.com/en/2-step-challenge/",
                "https://ftmo.com/en/trading-objectives/",
                "https://ftmo.com/en/how-it-works/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "method": "Static",
              "minimum": "4 days per phase",
              "period": "Unlimited",
              "reset": "00:00 CE(S)T",
              "basis": "Midnight balance less daily allowance on initial simulated capital",
              "openPositions": true,
              "note": "Standard conditions. Optional checkout configurations can change limits."
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "FTMO Challenge: 2-Step",
              "market": "CFD",
              "size": 50000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://ftmo.com/en/2-step-challenge/",
                "https://ftmo.com/en/trading-objectives/",
                "https://ftmo.com/en/how-it-works/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "method": "Static",
              "minimum": "4 days per phase",
              "period": "Unlimited",
              "reset": "00:00 CE(S)T",
              "basis": "Midnight balance less daily allowance on initial simulated capital",
              "openPositions": true,
              "note": "Standard conditions. Optional checkout configurations can change limits."
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "FTMO Challenge: 2-Step",
              "market": "CFD",
              "size": 100000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://ftmo.com/en/2-step-challenge/",
                "https://ftmo.com/en/trading-objectives/",
                "https://ftmo.com/en/how-it-works/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "method": "Static",
              "minimum": "4 days per phase",
              "period": "Unlimited",
              "reset": "00:00 CE(S)T",
              "basis": "Midnight balance less daily allowance on initial simulated capital",
              "openPositions": true,
              "note": "Standard conditions. Optional checkout configurations can change limits."
            }
          },
          {
            "size": 200000,
            "spec": {
              "name": "FTMO Challenge: 2-Step",
              "market": "CFD",
              "size": 200000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://ftmo.com/en/2-step-challenge/",
                "https://ftmo.com/en/trading-objectives/",
                "https://ftmo.com/en/how-it-works/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "method": "Static",
              "minimum": "4 days per phase",
              "period": "Unlimited",
              "reset": "00:00 CE(S)T",
              "basis": "Midnight balance less daily allowance on initial simulated capital",
              "openPositions": true,
              "note": "Standard conditions. Optional checkout configurations can change limits."
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#2077ed",
      "secondary": "#151822",
      "accent": "#8cc4ff",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "affiliateInfo": "https://ftmo.com/en/affiliate-programme/",
      "assets": [
        {
          "path": "/prop-firm-logos/ftmo.png",
          "format": "png",
          "source": "https://ftmo.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "Topstep",
    "slug": "topstep",
    "markets": [
      "FUTURES"
    ],
    "website": "https://topstep.com",
    "logoUrl": "/prop-firm-logos/topstep.png",
    "sortOrder": 5,
    "checked": true,
    "models": [
      {
        "name": "Trading Combine",
        "market": "FUTURES",
        "variants": [
          {
            "size": 50000,
            "spec": {
              "name": "Trading Combine",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://help.topstep.com/topstep-llc/en/articles/8284197-trading-combine-parameters",
                "https://www.topstep.com/topstep-prop"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$3,000"
                }
              ],
              "daily": "Optional $1,000",
              "maximum": "$2,000",
              "method": "End-of-day trailing",
              "minimum": "2 days",
              "period": "Unlimited",
              "consistency": "55% of target",
              "contracts": "5 mini / 50 micro",
              "basis": "Trails closing balance, locks at starting balance",
              "platforms": "TopstepX"
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "Trading Combine",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://help.topstep.com/topstep-llc/en/articles/8284197-trading-combine-parameters",
                "https://www.topstep.com/topstep-prop"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$6,000"
                }
              ],
              "daily": "Optional $2,000",
              "maximum": "$3,000",
              "method": "End-of-day trailing",
              "minimum": "2 days",
              "period": "Unlimited",
              "consistency": "55% of target",
              "contracts": "10 mini / 100 micro",
              "basis": "Trails closing balance, locks at starting balance",
              "platforms": "TopstepX"
            }
          },
          {
            "size": 150000,
            "spec": {
              "name": "Trading Combine",
              "market": "FUTURES",
              "size": 150000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://help.topstep.com/topstep-llc/en/articles/8284197-trading-combine-parameters",
                "https://www.topstep.com/topstep-prop"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$9,000"
                }
              ],
              "daily": "Optional $3,000",
              "maximum": "$4,500",
              "method": "End-of-day trailing",
              "minimum": "2 days",
              "period": "Unlimited",
              "consistency": "55% of target",
              "contracts": "15 mini / 150 micro",
              "basis": "Trails closing balance, locks at starting balance",
              "platforms": "TopstepX"
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#ffd000",
      "secondary": "#151822",
      "accent": "#fff4ae",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 124,
      "pattern": "speed",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "affiliateInfo": "https://www.topstep.com/affiliate-terms-and-conditions",
      "assets": [
        {
          "path": "/prop-firm-logos/topstep.png",
          "format": "png",
          "source": "https://topstep.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "Alpha Futures",
    "slug": "alpha-futures",
    "markets": [
      "FUTURES"
    ],
    "website": "https://alpha-futures.com",
    "logoUrl": "/prop-firm-logos/alpha-futures.jpg",
    "sortOrder": 29,
    "checked": true,
    "models": [
      {
        "name": "Zero",
        "market": "FUTURES",
        "variants": [
          {
            "size": 25000,
            "spec": {
              "name": "Zero",
              "market": "FUTURES",
              "size": 25000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://help.alpha-futures.com/en/articles/11771813-zero-account-overview",
                "https://alpha-futures.com/"
              ],
              "price": 89,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$1,500"
                }
              ],
              "daily": "$500",
              "maximum": "$1,000",
              "method": "End-of-day trailing",
              "contracts": "1 mini / 10 micro",
              "consistency": "None",
              "billing": "Monthly",
              "split": "90%",
              "basis": "Highest end-of-day balance",
              "note": "Daily loss guard is distinct from the maximum loss limit."
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "Zero",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://help.alpha-futures.com/en/articles/11771813-zero-account-overview",
                "https://alpha-futures.com/"
              ],
              "price": 169,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$3,000"
                }
              ],
              "daily": "$1,000",
              "maximum": "$2,000",
              "method": "End-of-day trailing",
              "contracts": "3 mini / 30 micro",
              "consistency": "None",
              "billing": "Monthly",
              "split": "90%",
              "basis": "Highest end-of-day balance",
              "note": "Daily loss guard is distinct from the maximum loss limit."
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "Zero",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://help.alpha-futures.com/en/articles/11771813-zero-account-overview",
                "https://alpha-futures.com/"
              ],
              "price": 279,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$6,000"
                }
              ],
              "daily": "$2,000",
              "maximum": "$3,000",
              "method": "End-of-day trailing",
              "contracts": "6 mini / 60 micro",
              "consistency": "None",
              "billing": "Monthly",
              "split": "90%",
              "basis": "Highest end-of-day balance",
              "note": "Daily loss guard is distinct from the maximum loss limit."
            }
          }
        ]
      },
      {
        "name": "Standard",
        "market": "FUTURES",
        "variants": [
          {
            "size": 50000,
            "spec": {
              "name": "Standard",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://help.alpha-futures.com/en/articles/11632512-standard-account-overview",
                "https://alpha-futures.com/"
              ],
              "price": 149,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$3,000"
                }
              ],
              "daily": "None",
              "maximum": "$2,000",
              "method": "End-of-day trailing",
              "contracts": "5 mini / 50 micro",
              "consistency": "50%",
              "billing": "Monthly",
              "split": "90%",
              "basis": "Highest end-of-day balance",
              "note": "Daily loss guard is distinct from the maximum loss limit."
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "Standard",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://help.alpha-futures.com/en/articles/11632512-standard-account-overview",
                "https://alpha-futures.com/"
              ],
              "price": 249,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$6,000"
                }
              ],
              "daily": "None",
              "maximum": "$3,000",
              "method": "End-of-day trailing",
              "contracts": "10 mini / 100 micro",
              "consistency": "50%",
              "billing": "Monthly",
              "split": "90%",
              "basis": "Highest end-of-day balance",
              "note": "Daily loss guard is distinct from the maximum loss limit."
            }
          },
          {
            "size": 150000,
            "spec": {
              "name": "Standard",
              "market": "FUTURES",
              "size": 150000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://help.alpha-futures.com/en/articles/11632512-standard-account-overview",
                "https://alpha-futures.com/"
              ],
              "price": 349,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$9,000"
                }
              ],
              "daily": "None",
              "maximum": "$4,500",
              "method": "End-of-day trailing",
              "contracts": "15 mini / 150 micro",
              "consistency": "50%",
              "billing": "Monthly",
              "split": "90%",
              "basis": "Highest end-of-day balance",
              "note": "Daily loss guard is distinct from the maximum loss limit."
            }
          }
        ]
      },
      {
        "name": "Advanced",
        "market": "FUTURES",
        "variants": [
          {
            "size": 50000,
            "spec": {
              "name": "Advanced",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://help.alpha-futures.com/en/articles/11634907-advanced-account-overview",
                "https://alpha-futures.com/"
              ],
              "price": 209,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$4,000"
                }
              ],
              "daily": "None",
              "maximum": "$1,750",
              "method": "End-of-day trailing",
              "contracts": "5 mini / 50 micro",
              "consistency": "40%",
              "billing": "Monthly",
              "split": "90%",
              "basis": "Highest end-of-day balance",
              "note": "Daily loss guard is distinct from the maximum loss limit."
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "Advanced",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://help.alpha-futures.com/en/articles/11634907-advanced-account-overview",
                "https://alpha-futures.com/"
              ],
              "price": 349,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$8,000"
                }
              ],
              "daily": "None",
              "maximum": "$3,500",
              "method": "End-of-day trailing",
              "contracts": "10 mini / 100 micro",
              "consistency": "40%",
              "billing": "Monthly",
              "split": "90%",
              "basis": "Highest end-of-day balance",
              "note": "Daily loss guard is distinct from the maximum loss limit."
            }
          },
          {
            "size": 150000,
            "spec": {
              "name": "Advanced",
              "market": "FUTURES",
              "size": 150000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://help.alpha-futures.com/en/articles/11634907-advanced-account-overview",
                "https://alpha-futures.com/"
              ],
              "price": 489,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$12,000"
                }
              ],
              "daily": "None",
              "maximum": "$5,250",
              "method": "End-of-day trailing",
              "contracts": "15 mini / 150 micro",
              "consistency": "40%",
              "billing": "Monthly",
              "split": "90%",
              "basis": "Highest end-of-day balance",
              "note": "Daily loss guard is distinct from the maximum loss limit."
            }
          }
        ]
      },
      {
        "name": "Direct",
        "market": "FUTURES",
        "variants": [
          {
            "size": 25000,
            "spec": {
              "name": "Direct",
              "market": "FUTURES",
              "size": 25000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://help.alpha-futures.com/en/articles/15838742-direct-account-overview",
                "https://alpha-futures.com/"
              ],
              "price": 349,
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ],
              "daily": "$500",
              "maximum": "$1,000",
              "method": "End-of-day trailing",
              "contracts": "2 mini / 20 micro",
              "consistency": "20%",
              "billing": "One-time",
              "split": "90%",
              "basis": "Highest end-of-day balance",
              "note": "Daily loss guard is distinct from the maximum loss limit."
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "Direct",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://help.alpha-futures.com/en/articles/15838742-direct-account-overview",
                "https://alpha-futures.com/"
              ],
              "price": 519,
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ],
              "daily": "$1,000",
              "maximum": "$2,000",
              "method": "End-of-day trailing",
              "contracts": "4 mini / 40 micro",
              "consistency": "20%",
              "billing": "One-time",
              "split": "90%",
              "basis": "Highest end-of-day balance",
              "note": "Daily loss guard is distinct from the maximum loss limit."
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "Direct",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://help.alpha-futures.com/en/articles/15838742-direct-account-overview",
                "https://alpha-futures.com/"
              ],
              "price": 689,
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ],
              "daily": "$2,000",
              "maximum": "$3,000",
              "method": "End-of-day trailing",
              "contracts": "8 mini / 80 micro",
              "consistency": "20%",
              "billing": "One-time",
              "split": "90%",
              "basis": "Highest end-of-day balance",
              "note": "Daily loss guard is distinct from the maximum loss limit."
            }
          },
          {
            "size": 150000,
            "spec": {
              "name": "Direct",
              "market": "FUTURES",
              "size": 150000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://help.alpha-futures.com/en/articles/15838742-direct-account-overview",
                "https://alpha-futures.com/"
              ],
              "price": 859,
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ],
              "daily": "$3,000",
              "maximum": "$4,500",
              "method": "End-of-day trailing",
              "contracts": "10 mini / 100 micro",
              "consistency": "20%",
              "billing": "One-time",
              "split": "90%",
              "basis": "Highest end-of-day balance",
              "note": "Daily loss guard is distinct from the maximum loss limit."
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#226fc4",
      "secondary": "#151822",
      "accent": "#7bcfff",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "path": "/prop-firm-logos/alpha-futures.jpg",
          "format": "jpg",
          "source": "https://alpha-futures.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "TradeDay",
    "slug": "tradeday",
    "markets": [
      "FUTURES"
    ],
    "website": "https://tradeday.com",
    "logoUrl": "/prop-firm-logos/tradeday.png",
    "sortOrder": 34,
    "checked": true,
    "models": [
      {
        "name": "Intraday",
        "market": "FUTURES",
        "variants": [
          {
            "size": 25000,
            "spec": {
              "name": "Intraday",
              "market": "FUTURES",
              "size": 25000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://www.tradeday.com/"
              ],
              "price": 99,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$1,500"
                }
              ],
              "maximum": "$1,000",
              "method": "Intraday trailing",
              "minimum": "5 days",
              "consistency": "30%",
              "contracts": "2 contracts / 20 micros",
              "billing": "One-time"
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "Intraday",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://www.tradeday.com/"
              ],
              "price": 124,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$3,000"
                }
              ],
              "maximum": "$2,000",
              "method": "Intraday trailing",
              "minimum": "5 days",
              "consistency": "30%",
              "contracts": "5 contracts / 50 micros",
              "billing": "One-time"
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "Intraday",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://www.tradeday.com/"
              ],
              "price": 248,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$6,000"
                }
              ],
              "maximum": "$3,000",
              "method": "Intraday trailing",
              "minimum": "5 days",
              "consistency": "30%",
              "contracts": "10 contracts / 50 micros",
              "billing": "One-time"
            }
          },
          {
            "size": 150000,
            "spec": {
              "name": "Intraday",
              "market": "FUTURES",
              "size": 150000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://www.tradeday.com/"
              ],
              "price": 398,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$9,000"
                }
              ],
              "maximum": "$4,500",
              "method": "Intraday trailing",
              "minimum": "5 days",
              "consistency": "30%",
              "contracts": "15 contracts / 50 micros",
              "billing": "One-time"
            }
          }
        ]
      },
      {
        "name": "End of Day",
        "market": "FUTURES",
        "variants": [
          {
            "size": 25000,
            "spec": {
              "name": "End of Day",
              "market": "FUTURES",
              "size": 25000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://www.tradeday.com/"
              ],
              "price": 173,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$1,500"
                }
              ],
              "maximum": "$1,000",
              "method": "End of Day trailing",
              "minimum": "5 days",
              "consistency": "30%",
              "contracts": "2 contracts / 20 micros",
              "billing": "One-time"
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "End of Day",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://www.tradeday.com/"
              ],
              "price": 248,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$3,000"
                }
              ],
              "maximum": "$2,000",
              "method": "End of Day trailing",
              "minimum": "5 days",
              "consistency": "30%",
              "contracts": "5 contracts / 50 micros",
              "billing": "One-time"
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "End of Day",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://www.tradeday.com/"
              ],
              "price": 498,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$6,000"
                }
              ],
              "maximum": "$3,000",
              "method": "End of Day trailing",
              "minimum": "5 days",
              "consistency": "30%",
              "contracts": "10 contracts / 50 micros",
              "billing": "One-time"
            }
          },
          {
            "size": 150000,
            "spec": {
              "name": "End of Day",
              "market": "FUTURES",
              "size": 150000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://www.tradeday.com/"
              ],
              "price": 725,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$9,000"
                }
              ],
              "maximum": "$4,500",
              "method": "End of Day trailing",
              "minimum": "5 days",
              "consistency": "30%",
              "contracts": "15 contracts / 50 micros",
              "billing": "One-time"
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#41bec8",
      "secondary": "#151822",
      "accent": "#b1f6fa",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "affiliateInfo": "https://www.tradeday.com/affiliate-program",
      "assets": [
        {
          "path": "/prop-firm-logos/tradeday.png",
          "format": "png",
          "source": "https://tradeday.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "MyFundedFutures",
    "slug": "myfundedfutures",
    "markets": [
      "FUTURES"
    ],
    "website": "https://myfundedfutures.com",
    "logoUrl": "/prop-firm-logos/myfundedfutures.png",
    "sortOrder": 25,
    "checked": true,
    "models": [
      {
        "name": "Signature",
        "market": "FUTURES",
        "variants": [
          {
            "size": 5000,
            "spec": {
              "name": "Signature",
              "market": "FUTURES",
              "size": 5000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://myfundedfutures.com"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$500"
                }
              ],
              "daily": "None",
              "maximum": "$250",
              "method": "Static",
              "consistency": "None",
              "contracts": "5 micros",
              "billing": "One-time"
            }
          },
          {
            "size": 10000,
            "spec": {
              "name": "Signature",
              "market": "FUTURES",
              "size": 10000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://myfundedfutures.com"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$1,000"
                }
              ],
              "daily": "None",
              "maximum": "$500",
              "method": "Static",
              "consistency": "None",
              "contracts": "10 micros",
              "billing": "One-time"
            }
          },
          {
            "size": 20000,
            "spec": {
              "name": "Signature",
              "market": "FUTURES",
              "size": 20000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://myfundedfutures.com"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$2,000"
                }
              ],
              "daily": "None",
              "maximum": "$1,000",
              "method": "Static",
              "consistency": "None",
              "contracts": "20 micros",
              "billing": "One-time"
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#d8ad56",
      "secondary": "#151822",
      "accent": "#ffe59b",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "path": "/prop-firm-logos/myfundedfutures.png",
          "format": "png",
          "source": "https://myfundedfutures.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "Tradeify",
    "slug": "tradeify",
    "markets": [
      "FUTURES"
    ],
    "website": "https://tradeify.co",
    "logoUrl": "/prop-firm-logos/tradeify.png",
    "sortOrder": 26,
    "checked": true,
    "models": [
      {
        "name": "Select",
        "market": "FUTURES",
        "variants": [
          {
            "size": 50000,
            "spec": {
              "name": "Select",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://tradeify.co"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": null
                }
              ],
              "consistency": "40%",
              "note": "Daily payouts option. Confirm evaluation terms with Tradeify."
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#00ec69",
      "secondary": "#151822",
      "accent": "#a8ffcb",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "path": "/prop-firm-logos/tradeify.png",
          "format": "png",
          "source": "https://tradeify.co",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "The5%ers",
    "slug": "the5ers",
    "markets": [
      "CFD"
    ],
    "website": "https://the5ers.com",
    "logoUrl": "/prop-firm-logos/the5ers.svg",
    "sortOrder": 1,
    "checked": true,
    "models": [
      {
        "name": "Winter Plan",
        "market": "CFD",
        "variants": [
          {
            "size": 50000,
            "spec": {
              "name": "Winter Plan",
              "market": "CFD",
              "size": 50000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://the5ers.com/winter-plan/"
              ],
              "price": 89,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "3%",
              "maximum": "10%",
              "period": "Unlimited",
              "leverage": "1:100",
              "withdrawal": "$250",
              "refund": "70% in Hub Credits with third payout",
              "note": "At least one trade per step. Seasonal plan, check availability."
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "Winter Plan",
              "market": "CFD",
              "size": 100000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://the5ers.com/winter-plan/"
              ],
              "price": 139,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "3%",
              "maximum": "10%",
              "period": "Unlimited",
              "leverage": "1:100",
              "withdrawal": "$250",
              "refund": "70% in Hub Credits with third payout",
              "note": "At least one trade per step. Seasonal plan, check availability."
            }
          }
        ]
      },
      {
        "name": "High Stakes · New",
        "market": "CFD",
        "variants": [
          {
            "size": 2500,
            "spec": {
              "name": "High Stakes · New",
              "market": "CFD",
              "size": 2500,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://the5ers.com/high-stakes/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "minimum": "3 profitable days per phase",
              "period": "Unlimited",
              "split": "80–100%"
            }
          },
          {
            "size": 5000,
            "spec": {
              "name": "High Stakes · New",
              "market": "CFD",
              "size": 5000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://the5ers.com/high-stakes/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "minimum": "3 profitable days per phase",
              "period": "Unlimited",
              "split": "80–100%"
            }
          },
          {
            "size": 10000,
            "spec": {
              "name": "High Stakes · New",
              "market": "CFD",
              "size": 10000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://the5ers.com/high-stakes/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "minimum": "3 profitable days per phase",
              "period": "Unlimited",
              "split": "80–100%"
            }
          },
          {
            "size": 25000,
            "spec": {
              "name": "High Stakes · New",
              "market": "CFD",
              "size": 25000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://the5ers.com/high-stakes/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "minimum": "3 profitable days per phase",
              "period": "Unlimited",
              "split": "80–100%"
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "High Stakes · New",
              "market": "CFD",
              "size": 50000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://the5ers.com/high-stakes/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "minimum": "3 profitable days per phase",
              "period": "Unlimited",
              "split": "80–100%"
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "High Stakes · New",
              "market": "CFD",
              "size": 100000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://the5ers.com/high-stakes/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "5%",
              "maximum": "10%",
              "minimum": "3 profitable days per phase",
              "period": "Unlimited",
              "split": "80–100%"
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#15a784",
      "secondary": "#151822",
      "accent": "#7de4cf",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "path": "/prop-firm-logos/the5ers.svg",
          "format": "svg",
          "source": "https://the5ers.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "Alpha Capital Group",
    "slug": "alpha-capital-group",
    "markets": [
      "CFD"
    ],
    "website": "https://alphacapitalgroup.uk",
    "logoUrl": "/prop-firm-logos/alpha-capital-group.png",
    "sortOrder": 15,
    "checked": true,
    "models": [
      {
        "name": "Alpha One",
        "market": "CFD",
        "variants": [
          {
            "size": 5000,
            "spec": {
              "name": "Alpha One",
              "market": "CFD",
              "size": 5000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://alphacapitalgroup.uk/product"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": null
                }
              ],
              "method": "Trailing",
              "platforms": "MT5"
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#346bb1",
      "secondary": "#151822",
      "accent": "#b1cefb",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "path": "/prop-firm-logos/alpha-capital-group.png",
          "format": "png",
          "source": "https://alphacapitalgroup.uk",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "FundingPips",
    "slug": "fundingpips",
    "markets": [
      "CFD"
    ],
    "website": "https://fundingpips.com",
    "logoUrl": "/prop-firm-logos/fundingpips.png",
    "sortOrder": 4,
    "checked": false,
    "models": [],
    "brand": {
      "primary": "#1476df",
      "secondary": "#151822",
      "accent": "#83bcff",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "path": "/prop-firm-logos/fundingpips.png",
          "format": "png",
          "source": "https://fundingpips.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "Blue Guardian",
    "slug": "blue-guardian",
    "markets": [
      "CFD"
    ],
    "website": "https://blueguardian.com",
    "logoUrl": "/prop-firm-logos/blue-guardian.png",
    "sortOrder": 17,
    "checked": true,
    "models": [
      {
        "name": "Instant",
        "market": "CFD",
        "variants": [
          {
            "size": 100000,
            "spec": {
              "name": "Instant",
              "market": "CFD",
              "size": 100000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://blueguardian.com"
              ],
              "price": 726.83,
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ],
              "daily": "$3,000",
              "maximum": "$6,000",
              "method": "Trailing",
              "basis": "Daily starting balance • maximum trails highest balance",
              "period": "Indefinite",
              "split": "Up to 90%",
              "frequency": "Instant payouts",
              "weekend": "Allowed",
              "overnight": "Allowed",
              "news": "Not allowed",
              "leverage": "Up to 1:30"
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#166ce1",
      "secondary": "#151822",
      "accent": "#54dcff",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "affiliateInfo": "https://blueguardian.com/affiliates",
      "assets": [
        {
          "path": "/prop-firm-logos/blue-guardian.png",
          "format": "png",
          "source": "https://blueguardian.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "E8 Markets",
    "slug": "e8-markets",
    "markets": [
      "CFD"
    ],
    "website": "https://e8markets.com",
    "logoUrl": "/prop-firm-logos/e8-markets.png",
    "sortOrder": 3,
    "checked": true,
    "models": [
      {
        "name": "E8 One",
        "market": "CFD",
        "variants": [
          {
            "size": 100000,
            "spec": {
              "name": "E8 One",
              "market": "CFD",
              "size": 100000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://e8markets.com"
              ],
              "price": 488,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$9,000"
                }
              ],
              "daily": "$4,000",
              "maximum": "$6,000",
              "method": "Dynamic",
              "note": "Example configuration with 6% drawdown. Options affect price and limits."
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#9394a5",
      "secondary": "#151822",
      "accent": "#ffffff",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "affiliateInfo": "https://e8markets.com/affiliate",
      "assets": [
        {
          "path": "/prop-firm-logos/e8-markets.png",
          "format": "png",
          "source": "https://e8markets.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "slug": "funding-traders",
    "companyName": "FundingTraders",
    "website": "https://fundingtraders.com",
    "markets": [
      "CFD"
    ],
    "sortOrder": 42,
    "logoUrl": null,
    "checked": true,
    "models": [
      {
        "name": "Instant",
        "market": "CFD",
        "variants": [
          {
            "size": 50000,
            "spec": {
              "name": "Instant",
              "market": "CFD",
              "size": 50000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://fundingtraders.com"
              ],
              "price": 479,
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ],
              "daily": "3%",
              "maximum": "6%",
              "consistency": "15%",
              "split": "90–100%",
              "minimum": "None",
              "note": "1% risk per trade."
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#34dc8e",
      "secondary": "#151822",
      "accent": "#c1ffe4",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": []
    }
  },
  {
    "companyName": "Goat Funded Trader",
    "slug": "goat-funded-trader",
    "markets": [
      "CFD",
      "FUTURES"
    ],
    "website": "https://goatfundedtrader.com",
    "logoUrl": "/prop-firm-logos/goat-funded-trader.png",
    "sortOrder": 39,
    "checked": true,
    "models": [
      {
        "name": "2 Step Promo",
        "market": "CFD",
        "variants": [
          {
            "size": 100000,
            "spec": {
              "name": "2 Step Promo",
              "market": "CFD",
              "size": 100000,
              "currency": "USD",
              "kind": "Two-step",
              "sources": [
                "https://help.goatfundedtrader.com/2-step-promo-100k.html",
                "https://www.goatfundedtrader.com/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                },
                {
                  "name": "Phase 2",
                  "target": "5%"
                }
              ],
              "daily": "3%",
              "minimum": "3 profitable days per evaluation phase",
              "consistency": "None during evaluation • 40% once funded",
              "note": "Conflicting limits. Help centre states 8% static, homepage displays 6%. Confirm before trading. Promotional pricing excluded."
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#91919a",
      "secondary": "#151822",
      "accent": "#ffffff",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "affiliateInfo": "https://app.goatfundedtrader.com/affiliate-application",
      "assets": [
        {
          "path": "/prop-firm-logos/goat-funded-trader.png",
          "format": "png",
          "source": "https://goatfundedtrader.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "DNA Funded",
    "slug": "dna-funded",
    "markets": [
      "CFD"
    ],
    "website": "https://dnafunded.com",
    "logoUrl": "/prop-firm-logos/dna-funded.png",
    "sortOrder": 12,
    "checked": false,
    "models": [],
    "brand": {
      "primary": "#754de9",
      "secondary": "#151822",
      "accent": "#ffffff",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "path": "/prop-firm-logos/dna-funded.png",
          "format": "png",
          "source": "https://dnafunded.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "FXIFY",
    "slug": "fxify",
    "markets": [
      "CFD"
    ],
    "website": "https://fxify.com",
    "logoUrl": "/prop-firm-logos/fxify.png",
    "sortOrder": 10,
    "checked": true,
    "models": [
      {
        "name": "One Phase",
        "market": "CFD",
        "variants": [
          {
            "size": 5000,
            "spec": {
              "name": "One Phase",
              "market": "CFD",
              "size": 5000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://fxify.com/programs/one-phase/"
              ],
              "phases": [
                {
                  "name": "Phase 1",
                  "target": null
                }
              ],
              "note": "Size listed on the programme page. Confirm pricing and rules at checkout."
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#d23f52",
      "secondary": "#151822",
      "accent": "#ffffff",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "path": "/prop-firm-logos/fxify.png",
          "format": "png",
          "source": "https://fxify.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "Maven Trading",
    "slug": "maven-trading",
    "markets": [
      "CFD"
    ],
    "website": "https://maventrading.com",
    "logoUrl": "/prop-firm-logos/maven-trading.png",
    "sortOrder": 13,
    "checked": true,
    "models": [
      {
        "name": "Standard 1-Step",
        "market": "CFD",
        "variants": [
          {
            "size": 2000,
            "spec": {
              "name": "Standard 1-Step",
              "market": "CFD",
              "size": 2000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://maventrading.com"
              ],
              "price": 15,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                }
              ],
              "daily": "3%",
              "maximum": "5%",
              "method": "Trailing",
              "basis": "Highest equity",
              "reset": "00:00 UTC",
              "split": "80%",
              "refund": "Third withdrawal"
            }
          },
          {
            "size": 5000,
            "spec": {
              "name": "Standard 1-Step",
              "market": "CFD",
              "size": 5000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://maventrading.com"
              ],
              "price": 19,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                }
              ],
              "daily": "3%",
              "maximum": "5%",
              "method": "Trailing",
              "basis": "Highest equity",
              "reset": "00:00 UTC",
              "split": "80%",
              "refund": "Third withdrawal"
            }
          },
          {
            "size": 10000,
            "spec": {
              "name": "Standard 1-Step",
              "market": "CFD",
              "size": 10000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://maventrading.com"
              ],
              "price": 37,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                }
              ],
              "daily": "3%",
              "maximum": "5%",
              "method": "Trailing",
              "basis": "Highest equity",
              "reset": "00:00 UTC",
              "split": "80%",
              "refund": "Third withdrawal"
            }
          },
          {
            "size": 20000,
            "spec": {
              "name": "Standard 1-Step",
              "market": "CFD",
              "size": 20000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://maventrading.com"
              ],
              "price": 68,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                }
              ],
              "daily": "3%",
              "maximum": "5%",
              "method": "Trailing",
              "basis": "Highest equity",
              "reset": "00:00 UTC",
              "split": "80%",
              "refund": "Third withdrawal"
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "Standard 1-Step",
              "market": "CFD",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://maventrading.com"
              ],
              "price": 170,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                }
              ],
              "daily": "3%",
              "maximum": "5%",
              "method": "Trailing",
              "basis": "Highest equity",
              "reset": "00:00 UTC",
              "split": "80%",
              "refund": "Third withdrawal"
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "Standard 1-Step",
              "market": "CFD",
              "size": 100000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://maventrading.com"
              ],
              "price": 380,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "8%"
                }
              ],
              "daily": "3%",
              "maximum": "5%",
              "method": "Trailing",
              "basis": "Highest equity",
              "reset": "00:00 UTC",
              "split": "80%",
              "refund": "Third withdrawal"
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#7542eb",
      "secondary": "#151822",
      "accent": "#e6cbff",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "affiliateInfo": "https://maventrading.com/affiliates",
      "assets": [
        {
          "path": "/prop-firm-logos/maven-trading.png",
          "format": "png",
          "source": "https://maventrading.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "slug": "funded-trading-plus",
    "companyName": "Funded Trading Plus",
    "website": "https://www.fundedtradingplus.com",
    "markets": [
      "CFD"
    ],
    "sortOrder": 43,
    "logoUrl": null,
    "checked": true,
    "models": [
      {
        "name": "1-Step Express",
        "market": "CFD",
        "variants": [
          {
            "size": 100000,
            "spec": {
              "name": "1-Step Express",
              "market": "CFD",
              "size": 100000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://www.fundedtradingplus.com"
              ],
              "price": 549,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "10%"
                }
              ],
              "daily": "4%",
              "maximum": "6%",
              "method": "Trailing",
              "basis": "Daily limit balance based",
              "leverage": "1:30",
              "news": "Subject to news policy"
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#387ce6",
      "secondary": "#151822",
      "accent": "#b3d3ff",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "affiliateInfo": "https://www.fundedtradingplus.com/affiliates",
      "assets": []
    }
  },
  {
    "companyName": "Apex Trader Funding",
    "slug": "apex-trader-funding",
    "markets": [
      "FUTURES"
    ],
    "website": "https://apextraderfunding.com",
    "logoUrl": "/prop-firm-logos/apex-trader-funding.jpg",
    "sortOrder": 6,
    "checked": false,
    "models": [],
    "brand": {
      "primary": "#b02e3f",
      "secondary": "#151822",
      "accent": "#ffffff",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "path": "/prop-firm-logos/apex-trader-funding.jpg",
          "format": "jpg",
          "source": "https://apextraderfunding.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "Lucid Trading",
    "slug": "lucid-trading",
    "markets": [
      "FUTURES"
    ],
    "website": "https://lucidtrading.com",
    "logoUrl": null,
    "sortOrder": 38,
    "checked": true,
    "models": [
      {
        "name": "LucidBLACK",
        "market": "FUTURES",
        "variants": [
          {
            "size": 25000,
            "spec": {
              "name": "LucidBLACK",
              "market": "FUTURES",
              "size": 25000,
              "currency": "USD",
              "kind": "Evaluation",
              "sources": [
                "https://lucidtrading.com"
              ],
              "phases": []
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "LucidBLACK",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "Evaluation",
              "sources": [
                "https://lucidtrading.com"
              ],
              "phases": []
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "LucidBLACK",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "Evaluation",
              "sources": [
                "https://lucidtrading.com"
              ],
              "phases": []
            }
          }
        ]
      },
      {
        "name": "LucidFLEX",
        "market": "FUTURES",
        "variants": [
          {
            "size": 25000,
            "spec": {
              "name": "LucidFLEX",
              "market": "FUTURES",
              "size": 25000,
              "currency": "USD",
              "kind": "Evaluation",
              "sources": [
                "https://lucidtrading.com"
              ],
              "phases": []
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "LucidFLEX",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "Evaluation",
              "sources": [
                "https://lucidtrading.com"
              ],
              "phases": []
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "LucidFLEX",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "Evaluation",
              "sources": [
                "https://lucidtrading.com"
              ],
              "phases": []
            }
          },
          {
            "size": 150000,
            "spec": {
              "name": "LucidFLEX",
              "market": "FUTURES",
              "size": 150000,
              "currency": "USD",
              "kind": "Evaluation",
              "sources": [
                "https://lucidtrading.com"
              ],
              "phases": []
            }
          }
        ]
      },
      {
        "name": "LucidPro",
        "market": "FUTURES",
        "variants": [
          {
            "size": 25000,
            "spec": {
              "name": "LucidPro",
              "market": "FUTURES",
              "size": 25000,
              "currency": "USD",
              "kind": "Evaluation",
              "sources": [
                "https://lucidtrading.com"
              ],
              "phases": []
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "LucidPro",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "Evaluation",
              "sources": [
                "https://lucidtrading.com"
              ],
              "phases": []
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "LucidPro",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "Evaluation",
              "sources": [
                "https://lucidtrading.com"
              ],
              "phases": []
            }
          },
          {
            "size": 150000,
            "spec": {
              "name": "LucidPro",
              "market": "FUTURES",
              "size": 150000,
              "currency": "USD",
              "kind": "Evaluation",
              "sources": [
                "https://lucidtrading.com"
              ],
              "phases": []
            }
          }
        ]
      },
      {
        "name": "LucidDirect",
        "market": "FUTURES",
        "variants": [
          {
            "size": 25000,
            "spec": {
              "name": "LucidDirect",
              "market": "FUTURES",
              "size": 25000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://lucidtrading.com"
              ],
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ]
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "LucidDirect",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://lucidtrading.com"
              ],
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ]
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "LucidDirect",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://lucidtrading.com"
              ],
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ]
            }
          },
          {
            "size": 150000,
            "spec": {
              "name": "LucidDirect",
              "market": "FUTURES",
              "size": 150000,
              "currency": "USD",
              "kind": "Instant",
              "sources": [
                "https://lucidtrading.com"
              ],
              "phases": [
                {
                  "name": "Funded",
                  "target": "Not applicable"
                }
              ]
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#77859d",
      "secondary": "#151822",
      "accent": "#d2e1ff",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": []
    }
  },
  {
    "companyName": "Elite Trader Funding",
    "slug": "elite-trader-funding",
    "markets": [
      "FUTURES"
    ],
    "website": "https://elitetraderfunding.app",
    "logoUrl": "/prop-firm-logos/elite-trader-funding.svg",
    "sortOrder": 28,
    "checked": true,
    "models": [
      {
        "name": "End of Day",
        "market": "FUTURES",
        "variants": [
          {
            "size": 50000,
            "spec": {
              "name": "End of Day",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://elitetraderfunding.app/end-of-day-evaluation"
              ],
              "price": 347,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$3,000"
                }
              ],
              "daily": "$1,100",
              "maximum": "$2,000",
              "method": "End-of-day trailing",
              "billing": "Monthly",
              "contracts": "8 mini / 80 micro"
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "End of Day",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://elitetraderfunding.app/end-of-day-evaluation"
              ],
              "price": 487,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$6,000"
                }
              ],
              "daily": "$2,200",
              "maximum": "$3,500",
              "method": "End-of-day trailing",
              "billing": "Monthly",
              "contracts": "14 mini / 140 micro"
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#28bb70",
      "secondary": "#151822",
      "accent": "#afffca",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "affiliateInfo": "https://elitetraderfunding.app/affiliates",
      "assets": [
        {
          "path": "/prop-firm-logos/elite-trader-funding.svg",
          "format": "svg",
          "source": "https://elitetraderfunding.app",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "Take Profit Trader",
    "slug": "take-profit-trader",
    "markets": [
      "FUTURES"
    ],
    "website": "https://takeprofittrader.com",
    "logoUrl": "/prop-firm-logos/take-profit-trader.svg",
    "sortOrder": 7,
    "checked": true,
    "models": [
      {
        "name": "Classic",
        "market": "FUTURES",
        "variants": [
          {
            "size": 25000,
            "spec": {
              "name": "Classic",
              "market": "FUTURES",
              "size": 25000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866438124957",
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/categories/40871348353949-Account-Plans"
              ],
              "price": 150,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$1,500"
                }
              ],
              "daily": "None",
              "maximum": "$1,000",
              "method": "End-of-day trailing",
              "minimum": "3 days",
              "contracts": "3 mini / 30 micro",
              "consistency": "50% during Test",
              "billing": "Monthly",
              "note": "PRO uses intraday drawdown. PRO+ returns to EOD."
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "Classic",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866438124957",
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/categories/40871348353949-Account-Plans"
              ],
              "price": 170,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$3,000"
                }
              ],
              "daily": "None",
              "maximum": "$2,000",
              "method": "End-of-day trailing",
              "minimum": "3 days",
              "contracts": "6 mini / 60 micro",
              "consistency": "50% during Test",
              "billing": "Monthly",
              "note": "PRO uses intraday drawdown. PRO+ returns to EOD."
            }
          },
          {
            "size": 150000,
            "spec": {
              "name": "Classic",
              "market": "FUTURES",
              "size": 150000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866438124957",
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/categories/40871348353949-Account-Plans"
              ],
              "price": 465,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$9,000"
                }
              ],
              "daily": "None",
              "maximum": "$4,500",
              "method": "End-of-day trailing",
              "minimum": "3 days",
              "contracts": "12 mini / 120 micro",
              "consistency": "50% during Test",
              "billing": "Monthly",
              "note": "PRO uses intraday drawdown. PRO+ returns to EOD."
            }
          }
        ]
      },
      {
        "name": "EOD",
        "market": "FUTURES",
        "variants": [
          {
            "size": 25000,
            "spec": {
              "name": "EOD",
              "market": "FUTURES",
              "size": 25000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866438043037",
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/categories/40871348353949-Account-Plans"
              ],
              "price": 160,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$1,500"
                }
              ],
              "daily": "$500",
              "maximum": "$1,000",
              "method": "End-of-day trailing",
              "minimum": "3 days",
              "contracts": "3 mini / 30 micro",
              "consistency": "50% during Test",
              "billing": "Monthly"
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "EOD",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866438043037",
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/categories/40871348353949-Account-Plans"
              ],
              "price": 209,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$3,000"
                }
              ],
              "daily": "$1,000",
              "maximum": "$2,000",
              "method": "End-of-day trailing",
              "minimum": "3 days",
              "contracts": "6 mini / 60 micro",
              "consistency": "50% during Test",
              "billing": "Monthly"
            }
          },
          {
            "size": 150000,
            "spec": {
              "name": "EOD",
              "market": "FUTURES",
              "size": 150000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866438043037",
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/categories/40871348353949-Account-Plans"
              ],
              "price": 499,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$9,000"
                }
              ],
              "daily": "$2,500",
              "maximum": "$4,500",
              "method": "End-of-day trailing",
              "minimum": "3 days",
              "contracts": "12 mini / 120 micro",
              "consistency": "50% during Test",
              "billing": "Monthly"
            }
          }
        ]
      },
      {
        "name": "Intraday",
        "market": "FUTURES",
        "variants": [
          {
            "size": 25000,
            "spec": {
              "name": "Intraday",
              "market": "FUTURES",
              "size": 25000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866422052125",
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/categories/40871348353949-Account-Plans"
              ],
              "price": 110,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$1,500"
                }
              ],
              "daily": "None",
              "maximum": "$1,000",
              "method": "Intraday trailing",
              "minimum": "3 days",
              "contracts": "3 mini / 30 micro",
              "consistency": "50% during Test",
              "billing": "Monthly"
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "Intraday",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866422052125",
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/categories/40871348353949-Account-Plans"
              ],
              "price": 150,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$3,000"
                }
              ],
              "daily": "None",
              "maximum": "$2,000",
              "method": "Intraday trailing",
              "minimum": "3 days",
              "contracts": "6 mini / 60 micro",
              "consistency": "50% during Test",
              "billing": "Monthly"
            }
          },
          {
            "size": 150000,
            "spec": {
              "name": "Intraday",
              "market": "FUTURES",
              "size": 150000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866422052125",
                "https://takeprofittraderhelp.zendesk.com/hc/en-us/categories/40871348353949-Account-Plans"
              ],
              "price": 360,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$9,000"
                }
              ],
              "daily": "None",
              "maximum": "$4,500",
              "method": "Intraday trailing",
              "minimum": "3 days",
              "contracts": "12 mini / 120 micro",
              "consistency": "50% during Test",
              "billing": "Monthly"
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#039e84",
      "secondary": "#151822",
      "accent": "#ccf7ed",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "path": "/prop-firm-logos/take-profit-trader.svg",
          "format": "svg",
          "source": "https://takeprofittrader.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "Bulenox",
    "slug": "bulenox",
    "markets": [
      "FUTURES"
    ],
    "website": "https://bulenox.com",
    "logoUrl": "/prop-firm-logos/bulenox.png",
    "sortOrder": 9,
    "checked": true,
    "models": [
      {
        "name": "Qualification · Trailing Drawdown",
        "market": "FUTURES",
        "variants": [
          {
            "size": 25000,
            "spec": {
              "name": "Qualification · Trailing Drawdown",
              "market": "FUTURES",
              "size": 25000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://bulenox.com/accounts-pricing"
              ],
              "price": 145,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$1,500"
                }
              ],
              "daily": "None",
              "maximum": "$1,500",
              "method": "Real-time trailing",
              "contracts": "3",
              "minimum": "None",
              "period": "30 days access",
              "openPositions": true,
              "basis": "Highest equity including commissions",
              "news": "Allowed",
              "billing": "One-time"
            }
          },
          {
            "size": 50000,
            "spec": {
              "name": "Qualification · Trailing Drawdown",
              "market": "FUTURES",
              "size": 50000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://bulenox.com/accounts-pricing"
              ],
              "price": 175,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$3,000"
                }
              ],
              "daily": "None",
              "maximum": "$2,500",
              "method": "Real-time trailing",
              "contracts": "7",
              "minimum": "None",
              "period": "30 days access",
              "openPositions": true,
              "basis": "Highest equity including commissions",
              "news": "Allowed",
              "billing": "One-time"
            }
          },
          {
            "size": 100000,
            "spec": {
              "name": "Qualification · Trailing Drawdown",
              "market": "FUTURES",
              "size": 100000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://bulenox.com/accounts-pricing"
              ],
              "price": 215,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$6,000"
                }
              ],
              "daily": "None",
              "maximum": "$3,000",
              "method": "Real-time trailing",
              "contracts": "12",
              "minimum": "None",
              "period": "30 days access",
              "openPositions": true,
              "basis": "Highest equity including commissions",
              "news": "Allowed",
              "billing": "One-time"
            }
          },
          {
            "size": 150000,
            "spec": {
              "name": "Qualification · Trailing Drawdown",
              "market": "FUTURES",
              "size": 150000,
              "currency": "USD",
              "kind": "One-step",
              "sources": [
                "https://bulenox.com/accounts-pricing"
              ],
              "price": 325,
              "phases": [
                {
                  "name": "Phase 1",
                  "target": "$9,000"
                }
              ],
              "daily": "None",
              "maximum": "$4,500",
              "method": "Real-time trailing",
              "contracts": "15",
              "minimum": "None",
              "period": "30 days access",
              "openPositions": true,
              "basis": "Highest equity including commissions",
              "news": "Allowed",
              "billing": "One-time"
            }
          }
        ]
      }
    ],
    "brand": {
      "primary": "#376bce",
      "secondary": "#151822",
      "accent": "#a3cdff",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "path": "/prop-firm-logos/bulenox.png",
          "format": "png",
          "source": "https://bulenox.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "companyName": "Earn2Trade",
    "slug": "earn2trade",
    "markets": [
      "FUTURES"
    ],
    "website": "https://earn2trade.com",
    "logoUrl": "/prop-firm-logos/earn2trade.svg",
    "sortOrder": 8,
    "checked": false,
    "models": [],
    "brand": {
      "primary": "#00afb7",
      "secondary": "#151822",
      "accent": "#abfbff",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "path": "/prop-firm-logos/earn2trade.svg",
          "format": "svg",
          "source": "https://earn2trade.com",
          "kind": "icon",
          "status": "legacy"
        }
      ]
    }
  },
  {
    "slug": "tickticktrader",
    "companyName": "TickTickTrader",
    "website": "https://tickticktrader.com",
    "markets": [
      "FUTURES"
    ],
    "sortOrder": 44,
    "logoUrl": null,
    "checked": false,
    "models": [],
    "brand": {
      "primary": "#6a7482",
      "secondary": "#151822",
      "accent": "#ffffff",
      "surface": "#090b12",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 148,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": []
    }
  }
]
$library$;
BEGIN
  FOR f IN SELECT value FROM jsonb_array_elements(library) LOOP
    INSERT INTO "PropFirmDirectoryEntry" (id,"companyName",slug,markets,website,"logoUrl","sortOrder","updatedAt","isActive")
    VALUES ('library-'||(f->>'slug'), f->>'companyName', f->>'slug',
      ARRAY(SELECT jsonb_array_elements_text(f->'markets'))::"MarketCategory"[],
      f->>'website', f->>'logoUrl', (f->>'sortOrder')::integer, now(), (f->>'checked')::boolean)
    ON CONFLICT (slug) DO NOTHING;
    INSERT INTO "PropCatalogue" (slug,brand,"checkedAt")
    VALUES(f->>'slug',f->'brand',CASE WHEN (f->>'checked')::boolean THEN reviewed END);
    FOR p IN SELECT value FROM jsonb_array_elements(f->'models') LOOP
      mid := (f->>'slug')||':'||(p->>'market');
      pid := mid||':'||(p->>'name');
      INSERT INTO "PropMarket" (id,"firmSlug",market)
      VALUES(mid,f->>'slug',(p->>'market')::"MarketCategory") ON CONFLICT DO NOTHING;
      INSERT INTO "PropProduct" (id,"marketId",name) VALUES(pid,mid,p->>'name');
      FOR v IN SELECT value FROM jsonb_array_elements(p->'variants') LOOP
        vid := pid||':'||(v->>'size')||':USD';
        INSERT INTO "PropVariant" (id,"productId",size,currency) VALUES(vid,pid,(v->>'size')::integer,'USD');
        INSERT INTO "PropSpecification" (id,"variantId",revision,"verifiedAt",snapshot)
        VALUES(vid||':1',vid,1,reviewed,v->'spec');
      END LOOP;
    END LOOP;
  END LOOP;
END $seed$;
