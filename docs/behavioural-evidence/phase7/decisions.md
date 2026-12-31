# Decision register | 28 findings

Approved means only the existing Phase 3 obligation already authorized by the brief. No proposed mechanism is approved by that label. Deferred means approval has not been supplied. No change is inferred from silence. The register preserves original findings and separates implementation recommendations. P3 and P4 refer to the supplied contract and adapter. S denotes library/src/server/services/.

## 01 · A persistent independent incident ID · Approved

- **Phase 3 requirement** — A persistent independent incident ID
- **Technical basis** — P4 bind uses external Link.id/action. Trade.id does not establish either.
- **Proposed handling** — Generate durable ID at admission independent of producer key. No binding without evidence.
- **Identity, provenance and analysis** — Bind through a distinct incident ID. Count once across consumers.
- **Historical compatibility** — Existing trades untouched.
- **Recommendation** — Enforce the original obligation. Treat the mechanism as a design choice.

## 02 · A same originating decision on retry · Deferred

- **Phase 3 requirement** — A same originating decision on retry
- **Technical basis** — P3 Fixture enforces one action per ID within a run. P4 trusts caller keys and cannot detect fresh keys for the same choice. API request key covers one route only.
- **Proposed handling** — Separate scoped transaction receipt and decision key. Require all downstream writers to reuse the authoritative binding.
- **Identity, provenance and analysis** — Keep retries on one action. Prevent repeated behaviour from transport retries.
- **Historical compatibility** — Older callers without an action stay unresolved.
- **Recommendation** — Seek approval for the addition before relying on it. Hold unsupported cases unresolved.

## 03 · A scope and subject · Approved

- **Phase 3 requirement** — A scope and subject
- **Technical basis** — P4 only supports live trade subjects and a loaded opportunity. A decline, omission or separate response cannot be represented by that adapter alone.
- **Proposed handling** — Add scoped opportunity and contextual subject readers later. Reject cross-owner references.
- **Identity, provenance and analysis** — Preserve a non-trade subject. A missed opportunity can remain identifiable.
- **Historical compatibility** — No fabricated Trade.
- **Recommendation** — Enforce the original obligation. Treat the mechanism as a design choice.

## 04 · A creation, recording and lifecycle · Approved

- **Phase 3 requirement** — A creation, recording and lifecycle
- **Technical basis** — P4 creates incidents anew at readAt. No persistent cancellation, dispute or predecessor handling.
- **Proposed handling** — Store admission receipt, creation instant and predecessor. Reserve cancelled keys and derive disputes from current evidence.
- **Identity, provenance and analysis** — Separate read time from admission. Exclude cancelled actions from current analysis.
- **Historical compatibility** — Read time stays processing metadata.
- **Recommendation** — Enforce the original obligation. Treat the mechanism as a design choice.

## 05 · B observation ID across replacements · Approved

- **Phase 3 requirement** — B observation ID across replacements
- **Technical basis** — P4 uses physical record ID for label links, which S/behaviour-labels.service.ts:168 recreates.
- **Proposed handling** — Stable observation slot per logical membership. A changed physical row supplies a new revision.
- **Identity, provenance and analysis** — Treat link recreation as version history. No new decision on re-add.
- **Historical compatibility** — Existing joins retain original IDs.
- **Recommendation** — Enforce the original obligation. Treat the mechanism as a design choice.

## 06 · B native version and assertion time · Deferred

- **Phase 3 requirement** — B native version and assertion time
- **Technical basis** — P4 capture token substitutes for source.version and readAt for recorded. Successive reads can duplicate an unchanged source.
- **Proposed handling** — Separate stable native or journal version, capture receipt, ingest and source times. Unknown native version explicitly marked.
- **Identity, provenance and analysis** — Keep native version independent of ingest. Avoid duplicate longitudinal samples.
- **Historical compatibility** — P4 tokens remain fixture-only.
- **Recommendation** — Seek approval for the addition before relying on it. Hold unsupported cases unresolved.

## 07 · B origin and actor · Deferred

- **Phase 3 requirement** — B origin and actor
- **Technical basis** — P4 assigns actor unknown and maps several origins by model or kind. Ownership does not prove authorship.
- **Proposed handling** — Add explicit unknown origin, distinct submitting actor and original actor. Directness evaluated per claim.
- **Identity, provenance and analysis** — Withhold attribution to the owner until provenance is known. No guessed self-report.
- **Historical compatibility** — No promotion of existing unknowns.
- **Recommendation** — Require explicit representation approval and versioned compatibility tests. Retain original semantics until then.

## 08 · B source field identity · Deferred

- **Phase 3 requirement** — B source field identity
- **Technical basis** — P4 packages a fill and checklist as strings. P3 expects an atomic item. Source event may be routed by multiple modules.
- **Proposed handling** — Keep a single immutable source fact per field/item. Treat grouped payload as one fact only if inseparable. Decompose later claims by dependencies.
- **Identity, provenance and analysis** — Split atomic claims. Do not count packaging as separate corroboration.
- **Historical compatibility** — Version encoding, retain old snapshots.
- **Recommendation** — Seek approval for the addition before relying on it. Hold unsupported cases unresolved.

## 09 · B semantic claim equality · Approved

- **Phase 3 requirement** — B semantic claim equality
- **Technical basis** — P4 claim is source identity. Cross-module contradictions can be missed. P3 compares literal values for equal claim keys.
- **Proposed handling** — Normalize comparable subject, baseline, units, time window and proposition separately from source slot.
- **Identity, provenance and analysis** — Align comparable facts before dispute checks. Avoid false conflict.
- **Historical compatibility** — No automated comparison across unverified versions.
- **Recommendation** — Enforce the original obligation. Treat the mechanism as a design choice.

## 10 · B derivation lineage · Approved

- **Phase 3 requirement** — B derivation lineage
- **Technical basis** — P4 inputs are empty for projections. P3 can check roots but cannot establish independence from different IDs.
- **Proposed handling** — Store explicit revision dependencies and accepted-suggestion parentage. Shared roots never increase corroboration.
- **Identity, provenance and analysis** — Keep parent revision edges. A suggestion adds no independent support.
- **Historical compatibility** — Legacy ancestry unknown.
- **Recommendation** — Enforce the original obligation. Treat the mechanism as a design choice.

## 11 · C attribution may remain unresolved · Deferred

- **Phase 3 requirement** — C attribution may remain unresolved
- **Technical basis** — P4 associates some general answers with entry and labels with response stage. Actual TradeBehaviourLabel lacks an incident.
- **Proposed handling** — Allow unknown stage for unresolved observations only. Require matching known subject and stage for resolution.
- **Identity, provenance and analysis** — Hold unknown-stage evidence outside incident attribution. Do not guess entry.
- **Historical compatibility** — No relabelling of legacy entries.
- **Recommendation** — Require explicit representation approval and versioned compatibility tests. Retain original semantics until then.

## 12 · C manual links preserve native history · Deferred

- **Phase 3 requirement** — C manual links preserve native history
- **Technical basis** — P3 oracle uses replacement and a new source address even for an unchanged fact. This conflicts with source uniqueness on relinking.
- **Proposed handling** — Separate immutable binding history referencing an unchanged basis revision. Preserve rationale, actor and link time.
- **Identity, provenance and analysis** — Keep link changes distinct from corrections. Exclude disputed observations.
- **Historical compatibility** — Keep native evidence immutable.
- **Recommendation** — Require explicit representation approval and versioned compatibility tests. Retain original semantics until then.

## 13 · C dimensions and deduplication · Deferred

- **Phase 3 requirement** — C dimensions and deduplication
- **Technical basis** — P4 dimensions are empty. P3 demonstration embeds tags. No deployed classification mapping exists.
- **Proposed handling** — Derive dimension membership per versioned policy, union canonical IDs. No automatic tags.
- **Identity, provenance and analysis** — Use one incident set across views. Repeated tags never multiply decisions.
- **Historical compatibility** — No change to existing analytics.
- **Recommendation** — Seek approval for the addition before relying on it. Hold unsupported cases unresolved.

## 14 · D single valid head and atomicity · Approved

- **Phase 3 requirement** — D single valid head and atomicity
- **Technical basis** — In-memory P3 guards forks only within a fixture. P4 reconstructs one capture. No cross-process guarantee.
- **Proposed handling** — Unique roots and predecessors, scoped transaction locks, compare expected head, retry only safe failures.
- **Identity, provenance and analysis** — Require a single revision head. Exclude conflicting forks.
- **Historical compatibility** — Additive storage.
- **Recommendation** — Enforce the original obligation. Treat the mechanism as a design choice.

## 15 · D real intervention versus correction · Approved

- **Phase 3 requirement** — D real intervention versus correction
- **Technical basis** — Plan versions have editReason where required but mutable confirmations and legacy exits lack old semantics.
- **Proposed handling** — Distinguish correction from new instruction at source. Unknown reason remains unclassified.
- **Identity, provenance and analysis** — Retain original decision absent new intent. An edit alone has no psychological meaning.
- **Historical compatibility** — No backfilled intent.
- **Recommendation** — Enforce the original obligation. Treat the mechanism as a design choice.

## 16 · D original target versus corrected predecessor · Deferred

- **Phase 3 requirement** — D original target versus corrected predecessor
- **Technical basis** — PositionFill.replacesFillId points at original close. P3 prior refers to the immediately previous revision, often a reversal.
- **Proposed handling** — Keep both references. Null withdrawal payload plus source address and explicit target.
- **Identity, provenance and analysis** — Preserve reversal and target IDs separately. A correction is no new intervention.
- **Historical compatibility** — Reuse existing fill keys.
- **Recommendation** — Seek approval for the addition before relying on it. Hold unsupported cases unresolved.

## 17 · D ledger admissibility · Approved

- **Phase 3 requirement** — D ledger admissibility
- **Technical basis** — P4 insists replacement immediately follows reversal as in S/position-ledger.service.ts:383–410. Schema alone does not require adjacency.
- **Proposed handling** — Scope check to this writer. Quarantine other patterns until a source adapter proves lineage.
- **Identity, provenance and analysis** — Limit adjacency checks to the known writer. Unknown writers cannot support automatic sequence claims.
- **Historical compatibility** — No global invalidation of older ledgers.
- **Recommendation** — Enforce the original obligation. Treat the mechanism as a design choice.

## 18 · D preservation of mutable records · Approved

- **Phase 3 requirement** — D preservation of mutable records
- **Technical basis** — S/trade-partial-exit.service.ts:114 deletes rows. S/trade-audit.service.ts:633 upserts. S/trades.service.ts:716 replaces allocations. Reset answers update.
- **Proposed handling** — Capture before destructive mutation and after change in one transaction. Preserve absence as unknown when unrecoverable.
- **Identity, provenance and analysis** — Preserve source preimages. No interpretation from missing deleted data.
- **Historical compatibility** — No identity from a missing predecessor.
- **Recommendation** — Enforce the original obligation. Treat the mechanism as a design choice.

## 19 · E usable locked plan · Approved

- **Phase 3 requirement** — E usable locked plan
- **Technical basis** — S/today-trade.service.ts:245–264 locks after quantity entry. Earliest locked version may differ from snapshot reference.
- **Proposed handling** — Record effective version and observed lock state separately. Withhold lock-before-entry comparisons without order proof.
- **Identity, provenance and analysis** — Record the referenced plan and lock separately. Withhold unproven adherence comparisons.
- **Historical compatibility** — Existing plan reader remains unchanged.
- **Recommendation** — Enforce the original obligation. Treat the mechanism as a design choice.

## 20 · E decision and execution clocks · Deferred

- **Phase 3 requirement** — E decision and execution clocks
- **Technical basis** — P4 correctly leaves decision unknown but has only editable date/minute and nullable zone. No source-native precision envelope.
- **Proposed handling** — Preserve raw precision, bounds, zone, origin and known time separately. Do not derive decision from logging.
- **Identity, provenance and analysis** — Keep decision clocks independent of execution. Withhold uncertain ordering.
- **Historical compatibility** — Missing dates remain unavailable.
- **Recommendation** — Seek approval for the addition before relying on it. Hold unsupported cases unresolved.

## 21 · E exact instant versus reliability · Deferred

- **Phase 3 requirement** — E exact instant versus reliability
- **Technical basis** — P4 uses confirmed for exact stored timestamps. P3 requires trustworthy temporal evidence.
- **Proposed handling** — Distinguish precision from verified event time. Keep exact source timestamps without asserting external truth.
- **Identity, provenance and analysis** — Keep precision separate from authority. Exact logging cannot prove decision time.
- **Historical compatibility** — Reassess before any sequence use.
- **Recommendation** — Seek approval for the addition before relying on it. Hold unsupported cases unresolved.

## 22 · E retrospective independence · Deferred

- **Phase 3 requirement** — E retrospective independence
- **Technical basis** — P3 boolean cannot express unknown. P4 marks all motive and review fields retrospective as a safeguard.
- **Proposed handling** — Tri-state retrospective flag. Unknown cannot qualify as contemporaneous.
- **Identity, provenance and analysis** — Prevent unknown recency being used as contemporaneous evidence.
- **Historical compatibility** — Existing true/false preserved only with basis.
- **Recommendation** — Require explicit representation approval and versioned compatibility tests. Retain original semantics until then.

## 23 · E outcome known before action · Approved

- **Phase 3 requirement** — E outcome known before action
- **Technical basis** — closedAt can clear, settledAt can be rewritten, paidDate is date-only. P3 helper trusts a caller verification flag.
- **Proposed handling** — Keep awareness, settlement, closure and receipt distinct. Require evidence for event kind, subject and ordering.
- **Identity, provenance and analysis** — Preserve awareness independently. No assumed response to outcomes.
- **Historical compatibility** — Historical order may remain unknowable.
- **Recommendation** — Enforce the original obligation. Treat the mechanism as a design choice.

## 24 · E participating account placeholders · Deferred

- **Phase 3 requirement** — E participating account placeholders
- **Technical basis** — S/participation.ts:91–139 allows zero risk, inferred close, opening equal to close. P4 flags but cannot identify every fallback.
- **Proposed handling** — Capture source method before fallback. Exclude synthetic terms from risk and ordering.
- **Identity, provenance and analysis** — Maintain one shared origin and flag defaults. Do not interpret placeholder risk.
- **Historical compatibility** — Preserve actual financial records.
- **Recommendation** — Seek approval for the addition before relying on it. Hold unsupported cases unresolved.

## 25 · F eligibility by analysis · Deferred

- **Phase 3 requirement** — F eligibility by analysis
- **Technical basis** — P4 consumes only description and ordering. P3 has a verification flag and a single status. It cannot prove causation or semantic relevance.
- **Proposed handling** — Require reasoned per-use assessment including attribution, completeness and secondary limitations. Keep all seven statuses.
- **Identity, provenance and analysis** — Keep claim provenance and policy version. One valid use cannot authorize another.
- **Historical compatibility** — No historical regrading.
- **Recommendation** — Seek approval for the addition before relying on it. Hold unsupported cases unresolved.

## 26 · F stale derivatives · Approved

- **Phase 3 requirement** — F stale derivatives
- **Technical basis** — P3 propagates some parent states. P4 cannot invalidate other captures. Earlier assessments may reflect superseded or deleted sources.
- **Proposed handling** — Evaluate latest dependency heads and binding bases, withhold stale claims until rebuilt.
- **Identity, provenance and analysis** — Keep prior derivations for as-of history. Invalidate stale current conclusions.
- **Historical compatibility** — Previous as-of views retained subject to erasure.
- **Recommendation** — Enforce the original obligation. Treat the mechanism as a design choice.

## 27 · I capture route coverage · Approved

- **Phase 3 requirement** — I capture route coverage
- **Technical basis** — P4 projects inputs without writer authentication, atomic source reads or protection against application bypass.
- **Proposed handling** — Capture at shared service transaction, inventory every writer, gate unsupported paths.
- **Identity, provenance and analysis** — Require traceable authenticated writers. Exclude uncovered paths from automatic attribution.
- **Historical compatibility** — Stage separately from current writes.
- **Recommendation** — Enforce the original obligation. Treat the mechanism as a design choice.

## 28 · I financial and psychology separation · Approved

- **Phase 3 requirement** — I financial and psychology separation
- **Technical basis** — P4 account links are context. Original psychology responses and performance reporting use independent readers.
- **Proposed handling** — No new score writes or legacy reinterpretation. Keep provenance distinct across rule versions.
- **Identity, provenance and analysis** — Keep existing records independent. Financial results never establish psychology.
- **Historical compatibility** — Legacy interfaces unchanged.
- **Recommendation** — Enforce the original obligation. Treat the mechanism as a design choice.
