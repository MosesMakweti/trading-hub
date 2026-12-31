# Traditorium Behavioural Evidence Contract · BE-7B.1

**RATIFIED FOR DOCUMENTATION — IMPLEMENTATION NOT AUTHORIZED**

| Record | Value |
|---|---|
| Revision | BE-7B.1 |
| Owner | Product owner |
| Decision date | 2026-12-29 |
| Decision scope | Contract wording only |
| Approved | 02, 06, 07, 08, 11, 12, 16, 20, 21, 22, 24, 25 |
| Deferred | 13 |
| Rejected | None |

This ratification authorizes documentation of the approved contract wording only. It does not authorize application implementation, database changes, evidence capture, financial idempotency changes, scoring changes, or production deployment.

**Predecessor** — [Phase 3 normative contract](../phase3-contracts/CONTRACT.md), SHA-256 `335994189fac796529d588e3792ecff905c9b44f17f33d1b616e198e7038d06e`. The complete inherited normative text follows the amendment schedule.

## Controlling amendment schedule

Read the inherited clauses together with the following twelve provisions. Each row reproduces the approved wording from the [Phase 7A ballot](../phase7a/contract-amendment-approval-matrix.md). Where a representation changes, that row controls only the stated difference. All other Phase 3 obligations continue unchanged. The [decision record](decision-BE-7B.1.md) identifies the amendment types.

| ID | Affected Phase 3 clause | Approved wording |
|---|---|---|
| 02 | A and C.2 · Retry identity | Separate scoped transaction receipt and decision key. Require all downstream writers to reuse the authoritative binding. |
| 06 | B · Native version and source time | Separate stable native or journal version, capture receipt, ingest and source times. Unknown native version explicitly marked. |
| 07 | B · Origin and actor representation | Add explicit unknown origin, distinct submitting actor and original actor. Directness evaluated per claim. |
| 08 | B and C.3 · Atomic source items | Keep a single immutable source fact per field/item. Treat grouped payload as one fact only if inseparable. Decompose later claims by dependencies. |
| 11 | B and C.1 · Unresolved observation stage | Allow unknown stage for unresolved observations only. Require matching known subject and stage for resolution. |
| 12 | C.4 · Attribution successor representation | Separate immutable binding history referencing an unchanged basis revision. Preserve rationale, actor and link time. |
| 16 | D · Original correction target and immediate revision predecessor | Keep both references. Null withdrawal payload plus source address and explicit target. |
| 20 | E · Decision and execution clocks | Preserve raw precision, bounds, zone, origin and known time separately. Do not derive decision from logging. |
| 21 | E · Time precision and authority | Distinguish precision from verified event time. Keep exact source timestamps without asserting external truth. |
| 22 | B and E · Retrospective marker | Tri-state retrospective flag. Unknown cannot qualify as contemporaneous. |
| 24 | D and E · Participating-account defaults | Capture source method before fallback. Exclude synthetic terms from risk and ordering. |
| 25 | F · Eligibility by use | Require reasoned per-use assessment including attribution, completeness and secondary limitations. Keep all seven statuses. |

## Reading the representation changes

- **07** adds an unknown origin and separates the two actor roles. The specific system-origin requirement for derived claims in §B still applies.
- **11** allows an unknown stage only while attribution is unresolved. It does not alter the required stage of an admitted incident.
- **12** places the documented attribution successor in binding history. The basis revision retains its original claim, value and source. The historical fixture's new capture version describes that fixture. The one-incident limit and audited conflict resolution in §C.4 still apply.
- **22** distinguishes yes, no and unknown for retrospective status. This remains separate from the reliability of event time.

## Decision outside the schedule

**13 — Deferred.** “Defer until policy version custody is specified.” Phase 3 §§B and C.6 remain authoritative in this area. No substitute policy is authorized.

---

# Inherited normative text · Phase 3 §§A–F and I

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

