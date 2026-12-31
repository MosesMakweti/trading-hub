# Owner ballot | Phase 7A
The Phase 3 contract remains authoritative. Each row is a separate decision. Recommendations have no approval effect. Record an owner and date for each selected disposition. An approval here would concern contract wording only. It would not authorize implementation.

## Decision sheet

| ID | Type | Recommendation | Owner decision required | Owner and date |
|---|---|---|---|---|
| 02 | Additive | Approve with separate financial authority. | ☐ Approve ☐ Reject ☐ Defer | Pending |
| 06 | Additive | Approve with explicit version basis. | ☐ Approve ☐ Reject ☐ Defer | Pending |
| 07 | Representation | Approve with minimal actor references. | ☐ Approve ☐ Reject ☐ Defer | Pending |
| 08 | Additive | Approve only with versioned item keys. | ☐ Approve ☐ Reject ☐ Defer | Pending |
| 11 | Representation | Approve only with mandatory resolution checks. | ☐ Approve ☐ Reject ☐ Defer | Pending |
| 12 | Representation | Approve with one current head and audited dispute handling. | ☐ Approve ☐ Reject ☐ Defer | Pending |
| 13 | Additive | Defer until policy version custody is specified. | ☐ Approve ☐ Reject ☐ Defer | Pending |
| 16 | Additive | Approve with native ledger as financial authority. | ☐ Approve ☐ Reject ☐ Defer | Pending |
| 20 | Additive | Approve with bounded times and unknowns. | ☐ Approve ☐ Reject ☐ Defer | Pending |
| 21 | Additive | Approve with recorded authority basis. | ☐ Approve ☐ Reject ☐ Defer | Pending |
| 22 | Representation | Approve with explicit versioned readers. | ☐ Approve ☐ Reject ☐ Defer | Pending |
| 24 | Additive | Approve prospectively only. | ☐ Approve ☐ Reject ☐ Defer | Pending |
| 25 | Additive | Approve with versioned non-sensitive reasons. | ☐ Approve ☐ Reject ☐ Defer | Pending |

## 02 · A same originating decision on retry · Deferred

| Review field | Finding |
|---|---|
| Phase 3 §A | Scoped original action is stable and unique. No durable command transport is specified. |
| Exact proposed handling | Separate scoped transaction receipt and decision key. Require all downstream writers to reuse the authoritative binding. |
| Reason | P3 Fixture enforces one action per ID within a run. P4 trusts caller keys and cannot detect fresh keys for the same choice. API request key covers one route only. |
| Impact | BehaviourCapture / Incident, Today, API and ledger. Retry effects stay separate from behavioural counts. Keep retries on one action. Prevent repeated behaviour from transport retries. |
| Historical compatibility | Older callers without an action stay unresolved. |
| Risk of approval | Receipt and binding lifetimes can diverge. Mis-scoping can hide a genuine second action. |
| Risk of deferral | No common downstream replay protocol. Keep behavioural admission off uncertain retries. Financial uniqueness must be addressed separately. |
| Recommendation | Approve with separate financial authority. |
| Owner decision | Explicit approval required. Pending item 02. |

## 06 · B native version and assertion time · Deferred

| Review field | Finding |
|---|---|
| Phase 3 §B | A native or verifiable capture version is required. Otherwise retain current-only provenance. |
| Exact proposed handling | Separate stable native or journal version, capture receipt, ingest and source times. Unknown native version explicitly marked. |
| Reason | P4 capture token substitutes for source.version and readAt for recorded. Successive reads can duplicate an unchanged source. |
| Impact | BehaviourRevision and Capture, adapter imports and repeat reads. Avoid repeated historical samples. Keep native version independent of ingest. Avoid duplicate longitudinal samples. |
| Historical compatibility | P4 tokens remain fixture-only. |
| Risk of approval | An ingest sequence can masquerade as an actual source version without a version basis. |
| Risk of deferral | Continuity across captures remains unverifiable. Exclude unstable history. |
| Recommendation | Approve with explicit version basis. |
| Owner decision | Explicit approval required. Pending item 06. |

## 07 · B origin and actor · Deferred

| Review field | Finding |
|---|---|
| Phase 3 §B | Origin is trader, system or import. Unknown actor is already allowed. |
| Exact proposed handling | Add explicit unknown origin, distinct submitting actor and original actor. Directness evaluated per claim. |
| Reason | P4 assigns actor unknown and maps several origins by model or kind. Ownership does not prove authorship. |
| Impact | Revision origin and actors, review, API and imports. Distinguish submission from testimony. Withhold attribution to the owner until provenance is known. No guessed self-report. |
| Historical compatibility | No promotion of existing unknowns. |
| Risk of approval | More actor data to protect. Broad unknown could obscure bad writers. |
| Risk of deferral | Unclear origins must remain outside analyses requiring a verified reporter. |
| Recommendation | Approve with minimal actor references. |
| Owner decision | Explicit approval required. Pending item 07. |

## 08 · B source field identity · Deferred

| Review field | Finding |
|---|---|
| Phase 3 §B | Atomic field and item identity, split compound claims and preserve dependencies. |
| Exact proposed handling | Keep a single immutable source fact per field/item. Treat grouped payload as one fact only if inseparable. Decompose later claims by dependencies. |
| Reason | P4 packages a fill and checklist as strings. P3 expects an atomic item. Source event may be routed by multiple modules. |
| Impact | Revision sourceField, Dependency, confirmation lists and PositionFill. Preserve one root even across multiple claims. Split atomic claims. Do not count packaging as separate corroboration. |
| Historical compatibility | Version encoding, retain old snapshots. |
| Risk of approval | Inconsistent item keys can split one fact or over-group independent facts. |
| Risk of deferral | Packed legacy projections cannot support independent per-item claims. |
| Recommendation | Approve only with versioned item keys. |
| Owner decision | Explicit approval required. Pending item 08. |

## 11 · C attribution may remain unresolved · Deferred

| Review field | Finding |
|---|---|
| Phase 3 §C | Stage is required even where incident identity is unresolved. |
| Exact proposed handling | Allow unknown stage for unresolved observations only. Require matching known subject and stage for resolution. |
| Reason | P4 associates some general answers with entry and labels with response stage. Actual TradeBehaviourLabel lacks an incident. |
| Impact | Observation and Binding, labels and unscoped review responses. Unknown-stage observations stay outside stage comparisons. Hold unknown-stage evidence outside incident attribution. Do not guess entry. |
| Historical compatibility | No relabelling of legacy entries. |
| Risk of approval | Unresolved queues can grow. A permissive resolver could attach evidence at the wrong stage. |
| Risk of deferral | Hold unstaged material outside the normalized contract. |
| Recommendation | Approve only with mandatory resolution checks. |
| Owner decision | Explicit approval required. Pending item 11. |

## 12 · C manual links preserve native history · Deferred

| Review field | Finding |
|---|---|
| Phase 3 §C | An attribution change uses a documented observation successor, preserving claim and value. |
| Exact proposed handling | Separate immutable binding history referencing an unchanged basis revision. Preserve rationale, actor and link time. |
| Reason | P3 oracle uses replacement and a new source address even for an unchanged fact. This conflicts with source uniqueness on relinking. |
| Impact | Binding and Revision, manual association and disputes. Link history can change without generating new source evidence. Keep link changes distinct from corrections. Exclude disputed observations. |
| Historical compatibility | Keep native evidence immutable. |
| Risk of approval | Concurrent links or a stale basis can create inconsistent effective history. |
| Risk of deferral | Require Phase 3 successors. Withhold transfers that cannot preserve native uniqueness. |
| Recommendation | Approve with one current head and audited dispute handling. |
| Owner decision | Explicit approval required. Pending item 12. |

## 13 · C dimensions and deduplication · Deferred

| Review field | Finding |
|---|---|
| Phase 3 §C | Dimensions are consumer references. Occurrences are unioned by incident identity. |
| Exact proposed handling | Derive dimension membership per versioned policy, union canonical IDs. No automatic tags. |
| Reason | P4 dimensions are empty. P3 demonstration embeds tags. No deployed classification mapping exists. |
| Impact | Versioned readers across all eight dimensions. No new evidence is admitted by a tag. Use one incident set across views. Repeated tags never multiply decisions. |
| Historical compatibility | No change to existing analytics. |
| Risk of approval | Changed policy could alter historical interpretation without reproducible versions. |
| Risk of deferral | Dimension-specific routing stays unavailable. Distinct incident counting is still required. |
| Recommendation | Defer until policy version custody is specified. |
| Owner decision | Explicit approval required. Pending item 13. |

## 16 · D original target versus corrected predecessor · Deferred

| Review field | Finding |
|---|---|
| Phase 3 §D | Revision prior points to its immediate predecessor. Original execution lineage must remain traceable. |
| Exact proposed handling | Keep both references. Null withdrawal payload plus source address and explicit target. |
| Reason | PositionFill.replacesFillId points at original close. P3 prior refers to the immediately previous revision, often a reversal. |
| Impact | PositionFill and Revision. Differentiate correction target from previous reversal in replay. Preserve reversal and target IDs separately. A correction is no new intervention. |
| Historical compatibility | Reuse existing fill keys. |
| Risk of approval | Two pointers can disagree. Reject mismatched scope and chain. |
| Risk of deferral | Retain native lineage. Withhold ambiguous cross-version claims. |
| Recommendation | Approve with native ledger as financial authority. |
| Owner decision | Explicit approval required. Pending item 16. |

## 20 · E decision and execution clocks · Deferred

| Review field | Finding |
|---|---|
| Phase 3 §E | Decision, event, source and recorded times are distinct. Comparisons require adequate ordering. |
| Exact proposed handling | Preserve raw precision, bounds, zone, origin and known time separately. Do not derive decision from logging. |
| Reason | P4 correctly leaves decision unknown but has only editable date/minute and nullable zone. No source-native precision envelope. |
| Impact | Incident and Revision clocks, Today, imports and payout histories. Prevent false temporal ordering. Keep decision clocks independent of execution. Withhold uncertain ordering. |
| Historical compatibility | Missing dates remain unavailable. |
| Risk of approval | Unsupported precision or timezone assumptions could fabricate chronology. |
| Risk of deferral | Withhold ordering where raw precision and zone are ambiguous. |
| Recommendation | Approve with bounded times and unknowns. |
| Owner decision | Explicit approval required. Pending item 20. |

## 21 · E exact instant versus reliability · Deferred

| Review field | Finding |
|---|---|
| Phase 3 §E | Confirmed chronology requires reliable evidence. An exact database value alone is insufficient. |
| Exact proposed handling | Distinguish precision from verified event time. Keep exact source timestamps without asserting external truth. |
| Reason | P4 uses confirmed for exact stored timestamps. P3 requires trustworthy temporal evidence. |
| Impact | Revision provenance and chronology readers. Separate clock fidelity from external verification. Keep precision separate from authority. Exact logging cannot prove decision time. |
| Historical compatibility | Reassess before any sequence use. |
| Risk of approval | Reliability flags can be overtrusted without evidence of method. |
| Risk of deferral | Exclude exact but unverifiable timestamps from causal ordering. |
| Recommendation | Approve with recorded authority basis. |
| Owner decision | Explicit approval required. Pending item 21. |

## 22 · E retrospective independence · Deferred

| Review field | Finding |
|---|---|
| Phase 3 §E | The retrospective marker is boolean, separate from occurrence and capture clocks. |
| Exact proposed handling | Tri-state retrospective flag. Unknown cannot qualify as contemporaneous. |
| Reason | P3 boolean cannot express unknown. P4 marks all motive and review fields retrospective as a safeguard. |
| Impact | Revision clock envelope, review and historical import. Preserve indeterminate recency. Prevent unknown recency being used as contemporaneous evidence. |
| Historical compatibility | Existing true/false preserved only with basis. |
| Risk of approval | Older boolean readers may coerce unknown to false. |
| Risk of deferral | No contemporaneous claim for unverified recency. Withhold incompatible observations. |
| Recommendation | Approve with explicit versioned readers. |
| Owner decision | Explicit approval required. Pending item 22. |

## 24 · E participating account placeholders · Deferred

| Review field | Finding |
|---|---|
| Phase 3 §E | Unknown evidence supplies no claim. Financial records alone establish no motivation. |
| Exact proposed handling | Capture source method before fallback. Exclude synthetic terms from risk and ordering. |
| Reason | S/participation.ts:91–139 allows zero risk, inferred close, opening equal to close. P4 flags but cannot identify every fallback. |
| Impact | Participation and TradeAccountExecution. Mark generated timestamps and default risk before persistence. Exclude them from behavioural comparisons. Maintain one shared origin and flag defaults. Do not interpret placeholder risk. |
| Historical compatibility | Preserve actual financial records. |
| Risk of approval | Unmarked legacy values could incorrectly be treated as observed. |
| Risk of deferral | Keep uncertain allocations contextual. Cannot reliably compare historical risk and sequence. |
| Recommendation | Approve prospectively only. |
| Owner decision | Explicit approval required. Pending item 24. |

## 25 · F eligibility by analysis · Deferred

| Review field | Finding |
|---|---|
| Phase 3 §F | Quality is per use and revision, with seven states. Fixture verification is only a prerequisite. |
| Exact proposed handling | Require reasoned per-use assessment including attribution, completeness and secondary limitations. Keep all seven statuses. |
| Reason | P4 consumes only description and ordering. P3 has a verification flag and a single status. It cannot prove causation or semantic relevance. |
| Impact | Revision, Binding and derived consumers. Preserve reason codes per intended comparison. Keep claim provenance and policy version. One valid use cannot authorize another. |
| Historical compatibility | No historical regrading. |
| Risk of approval | Uncontrolled reason vocabularies undermine consistency. Persisted explanations could leak personal details. |
| Risk of deferral | Keep seven original classifications, withhold any unsupported comparison. Less audit detail across uses. |
| Recommendation | Approve with versioned non-sensitive reasons. |
| Owner decision | Explicit approval required. Pending item 25. |

## Clarifications verified individually
All 15 carry forward the existing Phase 3 requirement only. No additional decision is needed to preserve these semantics. The proposed mechanisms remain subject to implementation review. No new contract change is authorized by their Phase 7 Approved label.

| ID | Original reference | Rationale | Affected evidence and engineering implication | Compatibility |
|---|---|---|---|---|
| 01 | A persistent independent incident ID | P4 bind uses external Link.id/action. Trade.id does not establish either. | Generate durable ID at admission independent of producer key. No binding without evidence. Bind through a distinct incident ID. Count once across consumers. | Existing trades untouched. |
| 03 | A scope and subject | P4 only supports live trade subjects and a loaded opportunity. A decline, omission or separate response cannot be represented by that adapter alone. | Add scoped opportunity and contextual subject readers later. Reject cross-owner references. Preserve a non-trade subject. A missed opportunity can remain identifiable. | No fabricated Trade. |
| 04 | A creation, recording and lifecycle | P4 creates incidents anew at readAt. No persistent cancellation, dispute or predecessor handling. | Store admission receipt, creation instant and predecessor. Reserve cancelled keys and derive disputes from current evidence. Separate read time from admission. Exclude cancelled actions from current analysis. | Read time stays processing metadata. |
| 05 | B observation ID across replacements | P4 uses physical record ID for label links, which S/behaviour-labels.service.ts:168 recreates. | Stable observation slot per logical membership. A changed physical row supplies a new revision. Treat link recreation as version history. No new decision on re-add. | Existing joins retain original IDs. |
| 09 | B semantic claim equality | P4 claim is source identity. Cross-module contradictions can be missed. P3 compares literal values for equal claim keys. | Normalize comparable subject, baseline, units, time window and proposition separately from source slot. Align comparable facts before dispute checks. Avoid false conflict. | No automated comparison across unverified versions. |
| 10 | B derivation lineage | P4 inputs are empty for projections. P3 can check roots but cannot establish independence from different IDs. | Store explicit revision dependencies and accepted-suggestion parentage. Shared roots never increase corroboration. Keep parent revision edges. A suggestion adds no independent support. | Legacy ancestry unknown. |
| 14 | D single valid head and atomicity | In-memory P3 guards forks only within a fixture. P4 reconstructs one capture. No cross-process guarantee. | Unique roots and predecessors, scoped transaction locks, compare expected head, retry only safe failures. Require a single revision head. Exclude conflicting forks. | Additive storage. |
| 15 | D real intervention versus correction | Plan versions have editReason where required but mutable confirmations and legacy exits lack old semantics. | Distinguish correction from new instruction at source. Unknown reason remains unclassified. Retain original decision absent new intent. An edit alone has no psychological meaning. | No backfilled intent. |
| 17 | D ledger admissibility | P4 insists replacement immediately follows reversal as in S/position-ledger.service.ts:383–410. Schema alone does not require adjacency. | Scope check to this writer. Quarantine other patterns until a source adapter proves lineage. Limit adjacency checks to the known writer. Unknown writers cannot support automatic sequence claims. | No global invalidation of older ledgers. |
| 18 | D preservation of mutable records | S/trade-partial-exit.service.ts:114 deletes rows. S/trade-audit.service.ts:633 upserts. S/trades.service.ts:716 replaces allocations. Reset answers update. | Capture before destructive mutation and after change in one transaction. Preserve absence as unknown when unrecoverable. Preserve source preimages. No interpretation from missing deleted data. | No identity from a missing predecessor. |
| 19 | E usable locked plan | S/today-trade.service.ts:245–264 locks after quantity entry. Earliest locked version may differ from snapshot reference. | Record effective version and observed lock state separately. Withhold lock-before-entry comparisons without order proof. Record the referenced plan and lock separately. Withhold unproven adherence comparisons. | Existing plan reader remains unchanged. |
| 23 | E outcome known before action | closedAt can clear, settledAt can be rewritten, paidDate is date-only. P3 helper trusts a caller verification flag. | Keep awareness, settlement, closure and receipt distinct. Require evidence for event kind, subject and ordering. Preserve awareness independently. No assumed response to outcomes. | Historical order may remain unknowable. |
| 26 | F stale derivatives | P3 propagates some parent states. P4 cannot invalidate other captures. Earlier assessments may reflect superseded or deleted sources. | Evaluate latest dependency heads and binding bases, withhold stale claims until rebuilt. Keep prior derivations for as-of history. Invalidate stale current conclusions. | Previous as-of views retained subject to erasure. |
| 27 | I capture route coverage | P4 projects inputs without writer authentication, atomic source reads or protection against application bypass. | Capture at shared service transaction, inventory every writer, gate unsupported paths. Require traceable authenticated writers. Exclude uncovered paths from automatic attribution. | Stage separately from current writes. |
| 28 | I financial and psychology separation | P4 account links are context. Original psychology responses and performance reporting use independent readers. | No new score writes or legacy reinterpretation. Keep provenance distinct across rule versions. Keep existing records independent. Financial results never establish psychology. | Legacy interfaces unchanged. |

Related policy decisions still required: 04, 05, 14, 18 and 26 must respect erasure and history limits. 19 and 27 need an operational failure policy. 10 and 13 must distinguish provenance from future consumer policy. 28 leaves historical scoring untouched.

Source check: phase7/decisions.md against phase7/contract.md and phase5/register.md. All 28 ordered IDs, headings, dispositions, rationales, proposed handling, impacts, historical notes and recommendations were present. Letters refer to the original Phase 3 sections.