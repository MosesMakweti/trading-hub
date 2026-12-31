# Conceptual deletion and recovery lifecycle

**BE-7C.1** · Product owner · 2026-12-29

**Policy documentation and validation only. Implementation and Phase 8 are not authorized.**

[BE-7B.1](../phase7b/contract-BE-7B.1.md) remains the governing behavioural evidence contract.

This sequence specifies future behaviour under the [policy](retention-deletion-policy.md) and [owner decisions](owner-decision-register.md). It describes no deployed process. [Validation limits](validation-report.md) apply.

## Account deletion sequence

1. **Verify authority and scope.** Authenticate the requester and establish the account, workspace, sources and relevant linked targets. Do not start the accepted-request clock for an unverified request.
2. **Disable access.** On acceptance of the verified permanent-deletion request, disable account access, including access through existing sessions or hosted export links. Record acceptance and the undo deadline.
3. **Maintain grace.** Allow seven days for authorized undo. Show deletion pending. Never claim erasure during this interval. An authorized undo before expiry ends this request for remaining eligible records. It cannot reverse an independent permanent deletion.
4. **Evaluate exceptions at expiry.** Begin permanent deletion when grace ends. Apply only documented mandatory legal or contractual exceptions meeting the policy requirements. Isolate the precise records retained, restrict access and exclude them from behavioural analysis. Refer unresolved questions for qualified review. Never invent a hold.
5. **Stop affected processing.** Block affected writes, export generation, pending imports, retries and other work that could recreate data.
6. **Invalidate pending work.** Cancel relevant jobs and invalidate temporary download capabilities. Confirm stale jobs and expired links cannot bypass deletion.
7. **Resolve relationships.** Trace the affected source, account and workspace graph through all shared dependencies. Identify independent surviving facts and any cross-account derivative that would otherwise disclose or misrepresent erased evidence.
8. **Remove personal outputs.** Purge identifiable scores, summaries, classifications, analytics, comparisons, reports, aggregates and dependent evidence. Remove affected outputs even when derived from several sources.
9. **Purge evidence history in dependency order.** Remove affected bindings and dependency edges before their referenced revisions. Remove dependent successors before predecessors, then observations and incidents once references are cleared. Remove associated source snapshots, attribution history and affected behavioural receipts. Do not create a substitute identity. If a dependency prevents safe removal, mark the request incomplete.
10. **Erase financial records.** Remove associated financial records wherever legally permitted and remove their replay keys. For an authorized exception, keep only the scoped records and permitted minimal keys under the separate financial rules.
11. **Coordinate all copies.** Cover caches, search indexes, temporary hosted exports, replicas, processors and backups. Verify hosted-file removal independently of URL revocation. Keep unresolved physical targets visible until verified.
12. **Verify and record minimal proof.** Check actual target absence, external confirmations, invalid access and no reintroduction through pending work. Keep only minimal scope and execution proof. Do not retain behavioural testimony, deleted payloads or a new identity. Distinguish documented exceptions from erased records.
13. **Close only after verification.** Mark completion only after every required deletion target is verified. Specify any authorized exception accurately. Missing processor confirmation, a failed purge or an unverified required backup expiry leaves the request **incomplete**. Continue protected reconciliation of outstanding targets without restoring erased material.

## Other deletion triggers

For rolling evidence expiry and permanent workspace or source deletion, apply the relevant dependency, purge and verification steps to that scope. Account-request grace does not restart or extend the 12-month occurrence window. When a financial operation is legitimately retained independently, strip the deleted behavioural links. A logical flag, hidden row or successful job submission does not establish physical erasure.

For temporary exports, deny expired links after 24 hours, automatically delete the hosted files at expiry and automatically verify deletion. Failed verification remains incomplete even when access has been successfully blocked.

## Backup restoration and deletion journal

1. Restore only into a restricted environment, isolated from service traffic, exports and background writers. Maximum backup retention is 30 days.
2. Replay the deletion journal, including erasures after the restored snapshot. Missing or incomplete journal coverage blocks reopening.
3. Reapply permanent erasures and their cascades. Enforce existing expiry deadlines, exceptions and pending account access restrictions. Do not restart any clock.
4. Verify all required erasures and affected projections before reopening services. If any target cannot be verified, maintain isolation. No operator override or backup may return permanently deleted personal evidence to active service.

Recovery is allowed only inside an approved archive or undo window. The account window is seven days. This document establishes no additional recovery period.
