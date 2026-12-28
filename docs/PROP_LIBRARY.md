# Prop Firm Library · Phase 1 recovery

The authenticated directory lives at /prop-firms. Existing account links use ?view=accounts or ?market=CFD / FUTURES. The map and evidence pages still use ?view=map and ?view=certificates. Public profile slugs live below /prop-firms/library/ to avoid collisions with private firm IDs.

## Publication

Apply the Prisma migration through the existing deployment process. It includes the reviewed import and only inserts missing legacy directory rows. Running seed:prop-firms alone does not install this catalogue. Use a dedicated migrated trading_hub_test database for the catalogue tests. Test both a blank database and an existing one with the original directory seeded.

Only reviewed administrator migrations should publish reference data. No client mutation or automated scraper writes official records. Keep draft verifiedAt null. A release must have an active directory identity, a checked profile, an unretired variant and a verified, effective revision. A null effectiveAt means the issuer did not specify an effective date. The database protects verified revision rows from update and deletion. Publish new prices and conditions by appending higher revisions. Retire withdrawn sizes instead of deleting them. New accounts in a later phase should pin the immutable specification ID.

The snapshot carries identity, size, currency, phase targets and shared terms. Rule exceptions carry their own phase, calculation details, source and dates. The enclosing verification date and source list apply to common terms. Missing values mean unverified. Explicit None means the issuer states no requirement.

## Research snapshot · 27 December 2026

Reconstructed from official product pages and help centre extracts reviewed in the original workspace. Sources are attached per variant. This is partial coverage and not a live feed. Review regional availability, terms and fees before publishing updates. Editorial colours are not certified palettes. The brand migration installs 16 official assets across 13 firms with source URLs, display roles and review dates. Legacy icons retain their original provenance label. TickTickTrader uses its full name pending an official asset. Check the remaining profiles for full lockups and theme variants.

Do not publish Apex Trader Funding, FundingPips, DNA Funded, Earn2Trade or TickTickTrader as active until current documentation can be confirmed. Goat Funded Trader maximum loss and FundedNext Stellar 2-Step 200K pricing have conflicting sources. Their briefings disclose the conflicts.

No affiliate relationship is asserted. A programme information page is not a purchase link. Populate affiliateUrl only for approved destinations. Offers require a verified start, expiry, description, code, and evidence URL. No purchase confirmation or account logging is performed by the catalogue.

## Programme coverage

- FundedNext — Stellar 2-Step (6), Stellar 1-Step (6), Stellar Lite (6), Stellar Instant (4), Flex (3), Rapid Pro (3), Rapid Daily (3), Direct (3)
- FTMO — FTMO Challenge: 1-Step (5), FTMO Challenge: 2-Step (5)
- Topstep — Trading Combine (3)
- Alpha Futures — Zero (3), Standard (3), Advanced (3), Direct (4)
- TradeDay — Intraday (4), End of Day (4)
- MyFundedFutures — Signature (3)
- Tradeify — Select (1)
- The5%ers — Winter Plan (2), High Stakes · New (6)
- Alpha Capital Group — Alpha One (1)
- FundingPips — pending research
- Blue Guardian — Instant (1)
- E8 Markets — E8 One (1)
- FundingTraders — Instant (1)
- Goat Funded Trader — 2 Step Promo (1)
- DNA Funded — pending research
- FXIFY — One Phase (1)
- Maven Trading — Standard 1-Step (6)
- Funded Trading Plus — 1-Step Express (1)
- Apex Trader Funding — pending research
- Lucid Trading — LucidBLACK (3), LucidFLEX (4), LucidPro (4), LucidDirect (4)
- Elite Trader Funding — End of Day (2)
- Take Profit Trader — Classic (3), EOD (3), Intraday (3)
- Bulenox — Qualification · Trailing Drawdown (4)
- Earn2Trade — pending research
- TickTickTrader — pending research
