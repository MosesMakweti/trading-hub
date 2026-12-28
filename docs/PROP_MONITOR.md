# Prop account monitoring

Apply the Prisma migration before rolling out the server. It adds PropWatch and PropWatchEvent, installs row triggers and creates a revision counter for existing accounts. It does not rewrite account balances, executions or catalogue terms. History prior to installation is limited to surviving source records.

## Interpretation

- Each report covers one active or most recent phase and the account currency. A stage opens at its saved starting balance. Ledger amounts are applied once in occurrence order. Journal allocations and statement records provide metadata, not a second source of net profit. Evaluation expenses remain separate.
- Trading days use local wall time at the configured IANA boundary. Without confirmed boundaries, UTC is a display grouping only. Execution times can be allocation times. Confirm them against statements before relying on day counts. Check imports for overlap with manual allocations.
- A manual balance correction changes balance but is not trading profit. A target measured against balance can move after reconciliation. No calculation changes official lifecycle status.
- There is no continuous position feed in this adapter. Balance-only estimates of equity room can miss an intraday breach. Missing equity is never a passing equity check. Actual firm statements govern. Stored equity is a separate observation, not a live quote.
- The optional monitoring array in versioned catalogue terms selects a validated policy by phase number and funded flag. The server reads the account's pinned revision. No client-submitted limits are accepted. Review any new adapter against the account agreement and provide tests before enabling it.

## Reviewed cases

[FTMO objectives](https://ftmo.com/en/trading-objectives/) cover midnight Prague resets, one-step end-of-day trailing and two-step static limits. Select the Best Day denominator from the applicable agreement. No version is inferred from the date an account was logged. Optional terms require separate review.

[FundedNext daily loss](https://help.fundednext.com/en/articles/8019811-how-can-i-calculate-the-daily-loss-limit) requires server time. Confirm the schedule before enabling daily calculations. Only supported Stellar fields from saved terms are decoded.

[Topstep Trading Combine](https://help.topstep.com/topstep-llc/en/articles/8284197-trading-combine-parameters) supplies the closing balance lock, 3:10 PM Chicago cutoff and the 55% best-day adjustment example. The optional daily limit is not assumed. The closing estimate uses the last recorded balance. Unrecorded activity and firm-specific adjustments can change the result.

## Operations

Changes to monitored source rows record old and new values and invalidate only affected accounts in the same transaction. The next account read or visible monitor poll replays that phase. The authenticated endpoint polls at 30-second intervals while the prop workspace or notification component is mounted. There is no offline worker or outbound notification delivery. Only the highest-priority current alert per account is surfaced. Concurrent readers use revision and session checks to avoid duplicate evaluation writes.

The report caches daily summaries, observed breaches and trade contributions. The latest 30 evaluation records appear in Rules. Intermediate states between reads have source audit records but may lack a separate evaluation. Full-phase replay is intentional for backdated edits. Before large-scale rollout, measure report size and audit retention, and add source-specific synchronization coverage and historical checkpoints where warranted.
