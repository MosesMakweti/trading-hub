# Traditorium · Behavioural evidence retention and deletion

**BE-7C.1** · Product owner · 2026-12-29

**Policy documentation and validation only. Implementation and Phase 8 are not authorized.**

[BE-7B.1](../phase7b/contract-BE-7B.1.md) remains the governing behavioural evidence contract.

The [owner decision register](owner-decision-register.md) records the approved A–J decisions. This policy specifies required outcomes. The [deletion lifecycle](deletion-lifecycle.md) describes the conceptual sequence. The [validation report](validation-report.md) distinguishes document checks from outstanding operational tests.

## Retention clocks

| Decision | Subject | Clock and required outcome |
|---|---|---|
| A, E | Active evidence and its history | Rolling 12 months from evidence occurrence. Expire the evidence and its associated history together. Reads, reviews and repeated access never reset the clock. |
| B, J | Verified permanent account deletion | Disable account access upon acceptance. Allow seven days for undo. Begin permanent deletion after that grace period, subject to documented exceptions. Grace is never completed erasure. |
| F | Full behavioural recovery receipt | Maximum seven days of receipt lifetime. Account deletion timing has no bearing on this limit. |
| F | Minimal financial replay key | Only while its corresponding financial operation is legitimately retained. No independent behavioural lifetime. |
| G | Backup copy | Maximum 30 days. Restore only under restricted conditions with erasure replay and verification. |
| H | Temporary hosted export | Signed download URL expires after 24 hours. Automatically delete the hosted file at expiry and verify deletion automatically. |

These clocks serve distinct purposes. An undo request, new review, corrected assertion, delayed attribution, export or restore cannot renew expired evidence. The grace period does not suspend rolling expiry. Permanent deletion of a linked source can require removal before ordinary expiry. No general grace period for rolling expiry or other deletion events is established here.

### A, D, E and I · Evidence and its consequences

Use the occurrence of the underlying evidence. A later edit or revision has no independent extension. Keep revisions, corrections, attribution history, rationale, actors, timestamps, provenance and dependency history for the same 12-month window. Delete them with the evidence. If occurrence is uncertain, preserve that uncertainty under BE-7B.1. Do not silently substitute first access, import or capture time. The ballot specifies no fallback clock. This case requires resolution before enforcement and grants no permission for indefinite retention.

Permanent deletion of an account, workspace or source cascades to linked behavioural evidence. Include references to trades, plans, reviews, labels, assessments, resets and participating accounts wherever present. Follow dependencies through all affected outputs. Purge personal psychology scores, analytics, summaries, classifications, comparisons, reports and other identifiable derivatives. Personal behavioural aggregates cannot stand in for deleted facts. Hashing or pseudonymization alone does not establish anonymity.

For shared dependencies, remove affected assertions and derived outputs. Preserve separable, independently supported facts only within their own authorized scope. Never silently assign an observation to another incident or keep an output whose basis has disappeared. If separation cannot be verified, suppress the affected result and leave deletion incomplete. BE-7B.1 withdrawal history applies within permitted retention. A logical withdrawal marker does not satisfy permanent physical deletion.

### B, C and J · Account erasure and recovery

After the verified request's seven-day undo period, permanently delete behavioural and financial records wherever legally permitted. Account access stays disabled during grace. Undo is limited to the approved window and cannot restore material already permanently deleted. No operator or backup override is permitted. The active evidence window does not set a general retention period for financial operations or require erasing independent financial records simply because a behavioural observation expires.

Only mandatory, documented, narrowly scoped legal or contractual exceptions may limit deletion. Qualified legal review must establish applicable jurisdiction, lawful purposes, business role, contracts, processors, statutory requirements and documented holds. For each exception record the specific records, authority, purpose, duration, access restrictions and expiry or review mechanism. Restrict use to the documented purpose. Financial or other records retained under an exception must never feed behavioural analysis. Review at the documented point and delete when the exception no longer applies. No legal obligation is assumed by engineering.

### F · Recovery and replay protection

Full behavioural recovery receipts must expire within seven days even when evidence remains active. Preserve only the authorized evidence provenance under E. Do not preserve the full receipt under another name. Separately scoped minimal financial idempotency keys may exist only during legitimate retention of the operation. Remove the associated key when the operation is deleted. Keys must contain no behavioural evidence and must never enable reconstruction of deleted activity. Receipt expiry is no proof that a financial request failed. The unresolved financial replay problem remains a separate gate.

### G and H · Copies and access

A backup's 30-day maximum gives no right to revive erased data. Reapply and verify permanent erasures before any restored service is accessible. A deletion request must account for copies that still await physical expiry.

Hosted exports are temporary delivery files. Permit only the authorized user to download them. Enforce signed URL expiry after 24 hours, deny expired-link reuse, automatically remove the hosted file at expiry and verify absence automatically. Revoke access for an affected deletion even if the URL has time remaining. If verification fails, keep access denied and the deletion incomplete. A file already downloaded by a user is outside the hosted-file verification boundary. Never claim removal from a device without evidence.

## Audit and implementation gates

Retain only minimal proof of deletion scope and execution. Exclude testimony, deleted content and reconstruction data. No replacement identity or placeholder user is permitted. No additional audit retention duration is set here.

Implementation cannot begin until all of the following are complete and separately authorized.

- Qualified legal review is completed.
- All four operational role-holders are appointed.
- The deletion path is technically validated.
- Shared dependencies and linked-source deletion are tested.
- Backup restoration and deletion-journal replay are tested.
- Export expiry and file deletion are tested.
- Financial replay-key separation and retention are validated.
- The outstanding financial idempotency problem is resolved.

Meeting these prerequisites confers no implementation or Phase 8 authorization.
