# Prop firm journey

## Rollout

Apply the Prisma migration 20261228150000_prop_journey after the monitoring migrations and regenerate the client. Keep existing catalogue revisions and account snapshots. Test in staging with two distinct curator users and a private attachment bucket before enabling publication.

Set PROP_CURATOR_IDS to comma-separated internal user IDs on the server. Leave it unset to deny access. In /prop-firms/research the author prepares a proposal with official sources and submits it. A different curator checks the documents, effective terms, affiliate destination, promotion dates and affected accounts before approving and publishing. Refresh the draft if the catalogue changed. Upload sourced PNG marks up to 700,000 bytes and four megapixels. Published terms apply to new enrolments. Existing accounts keep their snapshots.

Optional PROP_REMINDER_PRACTICE, PROP_REMINDER_PASS and PROP_REMINDER_FUNDED override the discipline prompts. Configure existing private media storage for uploaded originals. A generated PDF can be saved via the print dialog. Uploaded originals are trader supplied and are not independently verified.

## Interpreting activity

Recorded objectives are based on the current phase and available observations. Check missing intraday equity and manual restrictions with the firm. A practice pass does not confer external funding. A funding reference records the trader's statement. It does not authenticate a broker or create an external account.

Only confirmed payments contribute to received totals. Enter the net amount in the account currency. No FX conversion is inferred. Compare recorded costs and receipts separately from trading activity. The monitor polls while the app is open. The 14-day inactivity reminder describes ledger activity and does not establish a firm rule violation.

## Regression checks

Use an isolated PostgreSQL database with catalogue data. Run Vitest against src/server/services/prop-journey.test.ts, src/server/services/prop-research.test.ts and src/domain/prop-firms plus the account, trade and monitoring suites. The publication test rolls back its proposed revision. The journey tests simulate time between activations, cover FundedNext and Topstep and use disposable user records.
