# Retention and deletion · Owner decision register

**BE-7C.1** · Product owner · 2026-12-29

**Policy documentation and validation only. Implementation and Phase 8 are not authorized.**

[BE-7B.1](../phase7b/contract-BE-7B.1.md) remains the governing behavioural evidence contract.

The Product owner approved the following policy wording. The Phase 7C instructions are the decision source. The earlier [contract ballot](../phase7a/contract-amendment-approval-matrix.md) and [BE-7B.1 decision](../phase7b/decision-BE-7B.1.md) concern the evidence contract. They do not grant operational authority. Amendment 13 remains deferred.

## A — Active evidence retention

- Rolling 12-month retention measured from evidence occurrence.
- Reads, reviews and repeated access do not reset the clock.

## B — Account deletion

- Verified permanent-deletion request disables account access.
- Seven-day undo/grace period.
- No claim of completed erasure during the grace period.
- Begin permanent deletion after the grace period, subject to documented legal exceptions.

## C — Financial data

- Full deletion of behavioural and financial records wherever legally permitted.
- Any mandatory legal or contractual exception must be documented and narrowly scoped.
- Retained financial records must not be used for behavioural analysis.

## D — Derived data

- Purge associated personal derivatives when underlying evidence is deleted.
- Includes psychology scores, analytics, summaries, classifications, comparisons, reports and other identifiable downstream outputs.
- No retention of personal behavioural aggregates as a substitute.

## E — Revisions and attribution

- Preserve revisions, corrections, attribution history, rationale, actors, timestamps, provenance and dependency history for the same 12-month window.
- Delete associated history when underlying evidence is deleted.

## F — Recovery receipts

Separate behavioural recovery receipts from financial replay protection.

- Full behavioural recovery receipts: maximum seven days.
- Minimal financial idempotency/replay keys: retained only while the corresponding financial operation is legitimately retained.
- Financial keys must be separately scoped and must not contain behavioural evidence or permit reconstruction of deleted behavioural activity.

## G — Backups

- Maximum backup retention: 30 days.
- On restoration, replay deletion records and verify erasures before reopening services.
- Permanently deleted data must not be restored into active service.

## H — Exports

- Temporary hosted exports.
- Signed download URLs expire after 24 hours.
- Hosted export files must be automatically deleted at expiry.
- Automated deletion verification is required.

## I — Linked data

- Cascade deletion of linked behavioural evidence when its account, workspace or source is permanently deleted.
- Handle shared dependencies without leaving misleading or orphaned evidence.

## J — Recovery

- Recovery of deleted evidence only within the approved archive/undo window.
- Account deletion uses the seven-day grace period.
- No operator override or backup restoration may revive permanently deleted personal evidence.

## Additional approved safeguards

**Deletion audit.** Retain only minimal proof of deletion scope and execution. Do not retain behavioural testimony or deleted content in the deletion audit trail. Do not create a replacement identity or placeholder user to evade deletion.

**Export security.** Restrict access to the authorized user. Enforce signed URL expiry. Verify file deletion. Prevent reuse of expired links.

**Legal exceptions.** Engineering must not invent legal retention obligations. Qualified legal review must establish applicable jurisdiction, lawful purposes, business role, contracts, processors, statutory requirements and documented holds. Any exception must identify the specific records, authority, purpose, duration, access restrictions and expiry/review mechanism. Retained records under an exception must not be used for behavioural analysis.

## Operational responsibilities

| Responsibility | Assignment | Accountability |
|---|---|---|
| Privacy reviewer | Pending | Review scope, data minimization, shared-source handling and privacy risks. |
| Erasure operator | Pending | Coordinate execution and verification across all targets. Track incomplete work and recovery failures. |
| Audit custodian | Pending | Protect minimal deletion proof, control access and check that the journal supports restoration checks without retaining deleted content. |
| Legal escalation owner | Pending | Obtain qualified review, document narrow exceptions and coordinate expiry or review. |

All four appointments are outstanding. No role can override permanent erasure.

[Consolidated policy](retention-deletion-policy.md) · [Deletion lifecycle](deletion-lifecycle.md) · [Validation](validation-report.md)
