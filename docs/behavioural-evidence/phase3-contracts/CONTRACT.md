# Traditorium | Phase 3 behavioural evidence contract

**Status: candidate specification for review.** This document is normative for the proposed contract. The accompanying TypeScript is a test-only model of selected invariants. It takes normalized synthetic inputs. It cannot resolve real source identity, authorize access, establish truth or measure psychology. No live data, database models, migrations, production imports or application changes.

## Verified compatibility boundary

Local repository `/workspace/library`, HEAD `a036920` plus pending cleanup. Schema references below are in `prisma/schema.prisma`. Service paths beginning S are relative to `src/server/services/`. Existing identifiers are strings. New incident IDs, action keys, observation revisions and chronology bounds are proposals, not existing fields.

| Existing source | Constraint on future adapters |
|---|---|
| Trade.tradeDate DateTime @db.Date, executionMinutes Int, actualEntry Decimal?, tradeIntent TradeIntent?, selectedExecution Json?, opportunityId String? unique (980–1172). TradeOpportunity.originTradeId String? unique (1388). S/today-trade.service.ts createQuickIdea, updateIdea, recordFirstEntry, updateExecutionConfirmations. | One trade can start as an idea. Entry time and selections can be edited. A missing opportunity link proves nothing about original intent. Treat origin and execution as distinct roles. |
| TradePlanVersion (3075–3122) unique tradeId/versionNumber, locked, targetsSnapshot, editReason. S/trade-plan.service.ts savePlan and S/trade-plan-comparison.service.ts getExecutionBaselineVersion. | Earliest locked version is the comparison baseline. Preserve the actual entry or management reference separately. Target replacement can clear TradeActualPartialExit.plannedTargetId via SetNull (3154). |
| PerformanceRiskSnapshot.tradeId unique, planVersionId, riskPercent, riskAmount, initialStopSource, settledAt and calculationVersion (499 onward). S/performance-account.service.ts lockPerformanceRiskSnapshot and settlePerformanceTrade. | Risk terms and a recalculable outcome have separate lifecycles. A later settlement timestamp does not establish decision time. |
| PositionFill (784–833), unique sequence per performanceSnapshotId or accountExecutionId, reversesFillId unique, replacesFillId. S/position-ledger.service.ts correctFill. Legacy TradeActualPartialExit and S/trade-partial-exit.service.ts deletePartialExit. | Preserve effective chain. Legacy deleted details may be unrecoverable. Fills record closes and reversals, not every broker amendment. |
| TradeAccountAllocation unique tradeId/tradingAccountId (1479). TradeAccountExecution unique tradeId/propFirmAccountId (1601). S/participation.ts:91–139 and S/trade-executions.service.ts removeExecutionWithinTx. | Common decision, separate financial consequences. Exclude soft-deleted links from current membership. Placeholder plannedRiskAmount zero and openedAt defaulting to closedAt cannot establish risk or sequence. |
| TradeBehaviourLabel unique tradeId/behaviourLabelId (3233), S/behaviour-labels.service.ts:168 replaces links. TradeAuditAssessment unique auditId/tradeId (4873), S/trade-audit.service.ts:633 upserts snapshot, fingerprint and assessment time. | Current membership and latest assessment do not constitute complete history. A new join ID need not mean a new choice. |
| S/trade-review-v3.service.ts completeReview and setReviewTradeIntent, src/domain/trades/review-state.ts, src/domain/trades/review-evidence.ts. PsychologyQuestionnaireResponse.tradeId unique (1427). | Motive, process responses, suggested labels and historical answers can overlap. No writes to legacy scoring or questionnaire. |
| PsychologyResetSession (4487 onward) optional unique tradeId or opportunityId, trigger, flowVersion, answers, nextAction. S/psychology-reset.service.ts saveResetAnswer and completeReset. | The trigger is the prior incident. The next action is a stated intention until independently established. |
| AccountMilestone.achievedAt (2621 onward), Payout.status and paidDate DateTime? @db.Date (2670), PropActivity.eventKey optional unique (5823). S/prop-firms.service.ts createPayout and updatePayout. | Verify receipt separately from request, approval and amount. No universal cross-module incident key was identified. |

## A. Incident identity contract

An incident is a distinct evidenced decision, discretionary action, bounded omission or separately identified response. An automated consequence alone cannot originate one.

**Required normalized fields.** `Incident.id` is an opaque stable identifier in its own namespace. `scope` binds owner, live or isolated workspace and run if applicable. `action` is the durable originating decision key, shared by producers referring to that choice. `subject` is a typed existing ID. `category, stage, form` describe the act. `occurred, decision` are time values, explicitly unknown when necessary. `created, recorded` are canonical UTC record times with creation no later than recording. Optional `previous` references an existing incident in scope. Successors are the inverse relation. Neither link asserts cause.

| Category | Stage | Subject and boundary |
|---|---|---|
| enter | entry | Trade, identifiable commitment to enter |
| decline / miss | selection | Opportunity, explicit refusal or evidenced omission within a known window. A technical expiry is insufficient. |
| revisePlan | planning | Trade, actual change of intended terms |
| manage | management | Trade, independently chosen intervention |
| exit | exit | Trade, distinct choice to close. A partial automatically implementing a prior instruction does not qualify again. |
| respond | response | Trade, opportunity, payout or milestone, separately evidenced response. A later ordinary entry retains category enter with a contextual link to the preceding event. |

The form is decision, action, omission or response. A missed opportunity without execution remains opportunity-scoped. A trade can have no incidents or several. Account IDs, referenced versions, payout and milestone IDs are optional context, never occurrence multipliers.

**Lifecycle.** Unresolved material stays outside the incident registry. Admit an active incident only with an identifiable independent act. A credible conflict marks it disputed without duplicating it. Resolution restores the active view when no disputes remain. Cancel erroneous identity with actor, reason and recording time. Cancellation is terminal for that identity in this contract. Corrected observations remain traceable. A cancelled order may still represent a genuine decision, so cancellation of an order is not automatic invalidation of the choice.

## B. Observation provenance contract

An observation is one atomic assertion. An observation ID denotes the assertion history. A globally distinct revision ID denotes one immutable statement within it. Required fields in `contract.ts` are as follows.

- `id, revision, scope, subject, stage, incident`. Incident is nullable only for unresolved attribution. Primary subject and stage must match the resolved incident. Split compound claims. Cross-subject events remain contextual references.
- `source.module, model, record, version, field, at`. Field identifies an atomic item, including item key where necessary. Use a stable source revision or a verifiable capture version. If unavailable, preserve a current-only marker and capture identity. Do not invent earlier versions. The test adapter normalizes source addresses and assumes one issuing system for each model.
- `claim, value`. Claim identifies a comparable proposition including effective baseline, period and unit. Fixture values are normalized strings, booleans or null. False is an answer. A null value supplies no evidence. A numeric financial value alone supplies no motive.
- `kind` direct, reported, derived, context or unavailable. `origin` trader, system or import plus `actor` identifies who entered the observation or an explicit unknown actor. Record a reported motive only as trader testimony. Entry of a manual price establishes the record, not external verification.
- `event, recorded, source.at, retrospective` preserve the subject time, capture time, original source time and whether supplied retrospectively. These are independent of the incident's own creation time.
- `change, prior, reason` encode revision history. `inputs` names exact dependency revisions. A derived claim requires at least one earlier available input, system origin and a versioned rule. A suggestion accepted by the trader retains its input ancestry even where acceptance is a separate report.
- `verified` is a synthetic prerequisite flag in the test oracle. Real verification must be backed by the authority and completeness of the specific claim. `dimensions` is a set of consumer references. Quality is evaluated by revision and intended use under F, never one permanent grade for the trader.

## C. Attribution and deduplication

1. Validate ownership, workspace, primary subject and stage. Never infer common identity from time, symbol, price, user or trade alone.
2. Resolve the original action key within scope. Replaying an identical incident is a no-op. A known key with a different ID or a changed payload under an existing ID is a conflict requiring resolution. A downstream module without the key must use a verified explicit relation or remain unresolved. No new key per module.
3. Resolve the source item by scoped canonical model, record, source version and field. Module names are excluded so routing the same record twice cannot create a new observation. Exact revision replay is a no-op. Reject conflicting reuse. Separate fields can coexist.
4. Bind one atomic assertion to at most one counted incident. For an unresolved assertion, explicit same-subject, same-stage attribution creates a documented successor retaining the same claim and value. A new attribution version must not masquerade as a changed native record. The fixture uses a new capture version. Conflicting existing assignments require an audited resolution outside the test oracle.
5. Traverse dependency edges to original roots. Shared roots are overlapping evidence. Even distinct roots do not prove statistically independent witnesses. Conflicting prices, permissions and motives are separate propositions unless normalized to the same fact and effective version.
6. Count active or disputed incident identities once for occurrence reporting. Distinguish this from evidence eligibility. For a given use, union the canonical IDs reached by eligible current claims. Report limited evidence separately. Never sum per-account or per-dimension counts. A contextual financial row does not establish another act.

The only consumers are Impulse Control, Patience and Selectivity, Emotional Control, Risk Psychology, Outcome Independence, Decision Independence, Execution Composure and Psychological Consistency. Outcomes and consistency require linked comparisons and repeated observations respectively. They never create additional occurrences merely by being calculated.

## D. Historical preservation contract

Each successor must reference the current head of the same observation. Reject stale forks, dangling dependencies, cross-scope changes and changed claim semantics. Keep actor, recording time, reason, prior ID and original source. A new source record can replace an earlier one when explicit lineage is supplied. Recalculate dependent eligibility after any change.

| Operation | Transition and identity |
|---|---|
| Correction | Same real-world act, inaccurate report fixed. Append corrected value. No new incident. |
| Replacement | Retire the preceding version and supply a new current assertion. Preserve the predecessor. No new decision unless independent conduct is evidenced. |
| Reversal / deletion | Append a withdrawal marker with null value. Suppress earlier versions and dependent claims. A later authoritative replacement explicitly links to the withdrawal. A voided sole assertion prompts identity review, not an automatic new incident. |
| New decision | Different originating action and incident ID. Retain explicit predecessor if known. An order replacement executing a new instruction may require both financial supersession and a distinct behavioural act. |

**Source-specific rules.** Preserve entry-time selections separately from later checklist edits. Preserve effective plan plus target item within that version, including when a live target is replaced. Retain label membership and historical meaning across relabels. Preserve audit snapshot and fingerprint on reassessment. Separate legacy partial withdrawal from ledger reversal and replacement. Retain original effective execution time separately from correction time. Mark account amendments with actual versus default terms. Preserve locked risk basis separately from stop resolution or result recalculation. Keep reset answer revisions and flow version separate from later actions. Unknown change intent cannot create an incident. If the original has already disappeared, mark history incomplete. Never reconstruct by guessing or defeat authorized erasure.

## E. Chronological integrity contract

Canonical times carry the original source precision, timezone or known offset and UTC bounds. The synthetic oracle takes canonical ISO UTC millisecond strings and a zone label. It does not parse broker local times. Confirmed means one verified instant. Approximate means inclusive bounds. Inferred means calculated assumptions, usable as context only. Unknown means no defensible bounds. Retrospectively recorded is an independent flag that can accompany confirmed external timing. Descriptive testimony can remain useful with limited status.

- Decision time belongs to the choice. Execution belongs to the order or effective fill. Occurrence belongs to the fact being asserted. Never substitute source creation, modification, ingestion, settlement or import time for the decision.
- Preserve original local date and offset. Use TraderTimezoneVersion.timezone/effectiveFrom (schema 737), S/trader-time.service.ts and the appropriate broker zone. src/lib/timezone.ts:37–57 can deterministically select an ambiguous DST instant. Treat unresolved folds as bounded or unknown for ordering. Reject nonexistent local times until resolved. Expand date-only evidence to the full applicable local day. Missing zones cannot silently become UTC.
- Strict before requires the latest plausible earlier time to precede the earliest plausible later time. No ordering from ties, overlapping windows, database IDs, unknown or inferred times. Impossible intervals fail validation. Retrospective testimony alone cannot certify ordering.
- For outcome-aware comparisons require independently verified settled loss or confirmed PAID receipt, credible awareness and subsequent decision. This conservative oracle requires the event window to finish by the start of the knowledge window and both to finish strictly before the choice. A failed guard means withhold the comparison. It does not mean the event happened in reverse.
- Plan comparison requires the effective locked version reference, matching execution reference and an established order. A createdAt value is insufficient for proof of plan effectiveness. S/trade-lifecycle-sync.service.ts and src/domain/trades/lifecycle.ts nextClosedAt can reset closure on reopening. Require appropriate external evidence before relying on precise market closure.
- Same-session and longitudinal analysis must additionally check exposure windows, comparable policies and session definitions. They are outside the fixture oracle. No time relation proves psychological cause.

## F. Evidence quality contract

For each revision and use, evaluate in the following order. Retain secondary reasons in a future adapter even when a primary status takes precedence.

| Status and test token | Rule |
|---|---|
| Excluded — excluded | Reversed, superseded, deleted, cancelled or dependent on a withdrawn revision. Invalid scope or identity is rejected before admission. |
| Unknown — unknown | Missing value or unavailable evidence. Also applies later when required temporal or causal information is absent for the requested use. |
| Requires manual attribution — manual | Missing resolved incident or unresolved supporting link. No incident-specific use. |
| Unverified — unverified | Source verification or dependency support is incomplete. |
| Contradictory — contradictory | Current supported claims on the same incident and normalized proposition disagree, or a dependency is disputed. Retain both and withhold that proposition. |
| Eligible with limitations — limited | Retrospective assertion, context, limited dependency or approximate ordering input. Only the narrower claim may be described. |
| Eligible for future analysis — eligible | Verified, resolved and applicable to the stated use, with no unresolved exclusions. This never grants scoring approval. |

After checking conflicts, reject unsuitable use as unknown before assigning limited or eligible. Ordering requires a usable event time and a separate pairwise test. Attribution requires an explicit relevant trader report. The oracle checks origin and kind, leaving semantic relevance to source validation. Recompute after correction. A superseded revision becomes excluded, an unrelated claim remains usable, and a resolved dispute no longer propagates. A missing historical fact stays unknown.

## G. Hypothetical fixture library

All identifiers, times, assertions and example amounts in fixtures.ts and contract.test.ts are synthetic. Source field names in the harness may denote normalized claims, for example membership or nameAtCapture. They are not assertions of extra Prisma columns.

| Scenario | Expected and observed in the oracle | Authority and limits |
|---|---|---|
| A | 1 entry, 4 observations, derived label shares the confirmation root. | Trader supplies motive. Confirmation is assumed captured. No inference about historical checklist timing. |
| B | 1 missed opportunity, no trade needed. Explicit later pause increases count to 2. | Reset response supplies intention only. |
| C | Original incident retained, 0 added. Original stop and correction both readable. | Synthetic typo is declared. An actual order change would require further attribution. |
| D | 1 new management incident, 2 total with entry. | Separate deliberate instruction is given, not inferred from price. |
| E | 3 participation records, 1 decision, no behavioural support from account associations alone. | Models prop execution links. The schema does not imply three canonical Performance accounts. |
| F | 0 added. Previous label link remains traceable. Later report is limited. | Original is available in the fixture, unlike some live replacement paths. |
| G | 1 disputed incident. Both assertions retained. Correction resolves dispute. | Test uses one normalized proposition. A technical deviation and an emotion are not opposing answers to one proposition. |
| H | 1 subsequent decision. Verified earlier receipt and awareness permit temporal comparison. Unverified or overlapping timing does not. | Receipt supplied as a synthetic verified event. No causal attribution. |

## H. Automated validation report

**51 passed, 0 failed, 1 isolated test file.** Strict TypeScript checks passed. See results.txt for the complete test list. The run used Node 24.22.3, TypeScript 5.9.3 and Vitest 4.1.10. The suite uses no application imports, Prisma, network, environment files or database hooks. Repository vitest.config.ts normally uses vitest.setup.ts to prepare database-dependent tests. This suite uses Vitest in a separate root with no setup file.

Groups cover the eight scenario cases, identity and provenance, history and eligibility, chronology, and attribution amendments and dependency integrity. Additional cases include unresolved and foreign identities, replay, competing actions, multiple fields, stale revisions, reassignment safeguards, corrections, withdrawals, multi-level ancestry, source disputes, missing timestamps, overlapping windows, eligibility changes and dimension unions.

**Reproduction.** Extract into a standalone directory outside the application. Link its node_modules to the existing Traditorium dependency directory, then run `sh verify.sh` from that directory. The script unsets database connection variables and checks the three test-only TypeScript files before invoking Vitest. The archive intentionally omits dependencies.

**Uncovered cases.** No actual source adapters, runtime decoding of hostile payloads, transaction isolation, replay across separate processes, permission service, historical version recovery, provider time normalization, real DST conversion, financial verification, conflict adjudication, persistent cancellation history, privacy erasure or replay of real histories were tested. The single-scope oracle assumes normalized IDs, ordered delivery, verified inputs where marked and correctly classified action keys. It does not detect falsely distinct upstream action keys, prove key uniqueness across deployments or resolve split/merge cases. It tests current state, not an as-of database. Time helpers are prerequisites, not an implementation of a complete analytical decision. The tests validate the proposed invariants under these assumptions only.

## I. Consolidated technical contract

Sections A–F define the authoritative behaviour. Future adapters must apply this sequence consistently across all eight consumers.

1. Authenticate scope and validate source types, relation ownership and value semantics. Reject invalid identities. Preserve source uncertainty.
2. Normalize clocks, field identities, effective source revisions and change intent. Do not mint an incident from an observation or from technical activity alone.
3. Resolve the action under a stable scoped key. Use explicit references or leave unassigned. Reject conflicting replays without modifying the original.
4. Append observations and dependencies in verifiable order. Reject cycles, missing references, stale heads and cross-scope edits. Hold out-of-order input for explicit retry.
5. Resolve current history and supersession. Re-evaluate dependent claims and incident disputes. Preserve original authorized history. Separate current and historical views.
6. Evaluate eligibility for the question being asked. Check required chronology independently. Withhold unsupported comparisons and preserve reasons.
7. Project unique incident sets and coverage separately from financial consequences. Never write projected claims into PsychologyQuestionnaireResponse. No profitability-based psychology interpretation.

If the oracle accepts an input outside its stated assumptions, the normative contract still applies. No migration, production write or scoring change follows from a passing fixture.

## J. Implementation readiness

**Ready for a controlled next step:** the normalized identities, observation dependencies, synthetic history transitions, explicit chronology guards, and existing source references can guide a read-only adapter trial.

**Still unresolved:** production-wide action key issuance and retries, how to preserve native versus capture versions during reassignment, atomic preservation before source mutation, resolution of conflicting prior assignments, source-specific timestamps and actual data coverage. Real user validation requires separate authorization.

**Recommended Phase 4, pending approval:** trial read-only mapping for one Today entry and one corrected quantity-ledger exit against de-identified or synthetic source-shaped records. Compare the eight cases with the oracle. Verify ownership, soft deletion, corrected fills, absence of frozen confirmations and ambiguity across multiple exits. Require reproducible attribution and no invented event times. Keep the legacy pipeline unchanged. Decide on durable storage only after those gaps are measured. Stop before schema, migration, UI or scoring work.
