# Prop Firm Library · Phase 1 recovery

The authenticated directory lives at /prop-firms. Existing account links use ?view=accounts or ?market=CFD / FUTURES. The map and evidence pages still use ?view=map and ?view=certificates. Public profile slugs live below /prop-firms/library/ to avoid collisions with private firm IDs.

## Publication

Apply the Prisma migration through the existing deployment process. It includes the reviewed import and only inserts missing legacy directory rows. Running seed:prop-firms alone does not install this catalogue. Use a dedicated migrated trading_hub_test database for the catalogue tests. Test both a blank database and an existing one with the original directory seeded.

Only reviewed administrator migrations should publish reference data. No client mutation or automated scraper writes official records. Keep draft verifiedAt null. A release must have an active directory identity, a checked profile, an unretired variant and a verified, effective revision. A null effectiveAt means the issuer did not specify an effective date. The database protects verified revision rows from update and deletion. Publish new prices and conditions by appending higher revisions. Retire withdrawn sizes instead of deleting them. New accounts in a later phase should pin the immutable specification ID.

The snapshot carries identity, size, currency, phase targets and shared terms. Rule exceptions carry their own phase, calculation details, source and dates. The enclosing verification date and source list apply to common terms. Missing values mean unverified. Explicit None means the issuer states no requirement.

## Research snapshot · 27 December 2026

Reconstructed from official product pages and help centre extracts reviewed in the original workspace. Sources are attached per variant. This is partial coverage and not a live feed. Review regional availability, terms and fees before publishing updates. Editorial colours are not certified palettes. The brand migration installs 16 official assets across 13 firms with source URLs, display roles and review dates. Legacy icons retain their original provenance label. TickTickTrader uses its full name pending an official asset. Check the remaining profiles for full lockups and theme variants.

Do not publish Apex Trader Funding, DNA Funded, Earn2Trade or TickTickTrader as active until current documentation can be confirmed. Goat Funded Trader maximum loss and FundedNext Stellar 2-Step 200K pricing have conflicting sources. Their briefings disclose the conflicts.

No affiliate relationship is asserted. A programme information page is not a purchase link. Populate affiliateUrl only for approved destinations. Offers require a verified start, expiry, description, code, and evidence URL. No purchase confirmation or account logging is performed by the catalogue.

## Programme coverage

- FundedNext — Stellar 2-Step (6), Stellar 1-Step (6), Stellar Lite (6), Stellar Instant (4), Flex (3), Rapid Pro (3), Rapid Daily (3), Direct (3)
- FTMO — FTMO Challenge: 1-Step (5), 2-Step (5), Instant (5), Futures Growth and Pro (3 each)
- Topstep — Trading Combine (3)
- Alpha Futures — Zero (3), Standard (3), Advanced (3), Direct (4)
- TradeDay — Intraday (4), End of Day (4)
- MyFundedFutures — Signature (3)
- Tradeify — Select (1)
- The5%ers — Winter Plan (2), High Stakes · New (6)
- Alpha Capital Group — Alpha One 6/10/12% (17), Alpha Pro 6/8/10% (18), Swing (6), Direct (7)
- FundingPips — 1 Step Flex (5), Labs 001 (1), 2 Step Standard (5), Flex (5), Pro (6), Zero (6). Prices unverified.
- Equity Edge — Legacy, Swift and Flagship in both step counts (38), Instant (8)
- BrightFunded — Daily, Bright and Instant (18), Free $1K (1), BrightCore and BrightPlus (8)
- Blue Guardian — Instant (1)
- E8 Markets — E8 One (1)
- FundingTraders — Instant (1)
- Goat Funded Trader — 2 Step Promo (1), 1 Step GOAT, 2 Step GOAT and Premium, Instant Daily, Hero and Premium, Blitz (46), GOAT Daily, Flex, EOD, Instant and Static futures configurations (43)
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

## Catalogue expansion · 1 January 2027

The data-only migration `20270101180000_prop_library_expansion` uses the existing library tables. On the original seed, 15 additional firms supply 66 models and 311 size options. FXIFY gains seven additional One Phase sizes and eight Three Phase sizes. Eighteen previously unpriced sizes receive revision 2. That makes 423 priced options out of 449 across 35 documented firms. Counts describe the repository snapshot only. Curator changes, disabled entries and retired variants can change the deployed totals.

| New profile | Models | Size options | Source used |
|---|---:|---:|---|
| ThinkCapital | 4 | 20 | Programme size buttons for Lightning, Nexus and both Dual Step styles |
| City Traders Imperium | 3 | 17 | One-time payments on the 1-Step, 2-Step and Direct Funding cards |
| Finotive Funding | 6 | 32 | Challenge, Instant and Pro configuration tables by size |
| Instant Funding | 8 | 47 | In-stock, purchasable variations using regular price |
| For Traders | 3 | 15 | USD Forex offers embedded in the challenges page |
| AquaFunded | 1 | 1 | Pro Instant 100K single-account quote before promotion |
| Lark Funding | 2 | 2 | Public Beta and Instant examples |
| Blueberry Funded | 12 | 70 | Evaluation, instant and synthetic indices price maps plus Blueberry Futures tables |
| Top One Trader | 5 | 27 | Standard fees before codes. Add CFD to existing directory markets, preserving Futures |
| OneUp Trader | 2 | 10 | Evaluation and Pro monthly subscriptions |
| UProfit Trader | 2 | 8 | Day Soft and Day Flex monthly subscriptions |
| DayTraders | 11 | 37 | Single-account tier by platform with a corresponding checkout option |
| FunderPro Futures | 1 | 3 | Monthly challenge rows. Conflicting activation and consistency text flagged |
| The Trading Pit | 2 | 5 | Futures Prime and Futures Instant only |
| Blue Guardian Futures | 4 | 17 | Tradovate reference configurations, original prices before discounts |

Read each snapshot's sources and notes before relying on it. Reset costs, optional add-ons and activation fees are separate from initial prices. Topstep shows Standard with the alternative path in the note. FundedNext Rapid Daily uses the advertised shared Rapid Pro & Daily offer, which may expire. Goat Funded Trader's quoted $99 applies only to its named promo. No coupons or affiliate destinations were added. No missing limit implies permission. In particular a missing phase target stays unknown. The library uses the directory marks as legacy assets. The palettes are editorial.

### Withheld from publication

- Apex Trader Funding and Earn2Trade returned access restrictions. DNA Funded did not resolve to usable documentation. TickTickTrader's public site returned a missing page. Keep these four pending.
- Leeloo Trading displayed a relaunch notice without an account price list. SurgeTrader returned a landing redirect. Smart Prop Trader redirected to a different brand. Legends Trading identifies itself as an independent guide to Legend Capital on its [about page](https://www.legendstrading.com/about). Do not assign those offers to the old directory identities.
- [Trade The Pool](https://tradethepool.com/the-program/) advertises stock and ETF buying power. The directory says CFD and the catalogue supports CFD and futures only. Do not equate buying power with starting balance.
- Lucid's 15 options include a legacy Black programme and lack confirmed per-size checkout prices. No estimated exchange rates, inferred prices or guessed availability are used.

### Review and verification

Before release, independently check the linked issuer terms and compare against any existing curator edits. The import skips existing profile slugs, inactive or renamed identities, newer revisions and retired price targets. No user accounts or historical snapshots are rewritten. Enrolment requires the latest effective revision. Existing accounts remain linked to their original IDs.

Use the full migration chain on a disposable trading_hub_test database. Run the prop-firm Vitest suites, including prop-catalogue-expansion.test.ts, prop-management.test.ts and prop-journey.test.ts. These validate database and application compatibility. They cannot confirm future checkout availability.

### Seven-firm review · 2027-01-01

The migration ending in prop_seven_programmes adds reference data only. The account denomination is currency. The list fee uses priceCurrency when supplied and otherwise inherits currency. Never convert a fee into an expense or assume a promotional checkout price. Zero means explicitly free. Absent price means unverified.

- [FundingPips](https://help.fundingpips.com/hc/en-us/articles/48368490585105-Compare-Account-Models) confirms six active models. The checkout blocked access and the help articles do not confirm the 28 fees. Platform and add-on availability varies.
- [Equity Edge](https://equityedge.io/) publishes the price and phase matrices in its challenge selector.
- [Alpha Capital](https://alphacapitalgroup.uk/product) shows on-demand and alternative bi-weekly quotes for Pro. Use the visible objectives selector rather than internal plan rows that can disagree. Check actual checkout before purchase. Retire the generic Alpha One placeholder without rewriting enrolment history.
- [FTMO CFD](https://ftmo.com/en/instant-account/) publishes EUR fees for the selected USD size ladder. [Futures](https://ftmo.com/en/futures/comparison-table/) quotes monthly USD fees. Regional accounts and optional upgrades are outside this snapshot.
- [BrightFunded](https://brightfunded.com/cfds/1-step-daily) uses EUR for paid CFDs and USD for futures. The free challenge is availability-limited. [BrightLite and BrightClassic](https://brightfunded.com/perps) are crypto perpetual presets. No perpetual category exists in MarketCategory. Do not misclassify them as CFDs.
- [GOAT](https://www.goatfundedtrader.com/pricing-data.js) publishes its options and checkout matrix. Round list fees as the configurator does. Optional configurations belong in add-ons. Preserve the specific $99 promo separately. [Futures](https://goatfundedfutures.com/) offers configuration-dependent pricing.
- [Blueberry](https://blueberryfunded.com/) matches the existing ten paid price maps and [two futures ladders](https://blueberryfutures.com/). Keep those 70 variants. The [three-step plan](https://help.blueberryfunded.com/en/articles/12076934-overview-of-the-3-step-plan) appears as a promotion bonus. No standalone price table was confirmed. Practice demos excluded.
