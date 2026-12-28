import { prisma } from "@/server/db";
import { terms } from "@/domain/prop-firms/catalogue";
import { policyFor, policySchema } from "@/domain/prop-firms/monitor-policy";
import { monitor, type Observation } from "@/domain/prop-firms/monitor";
import { tradingDayKeyFor } from "@/domain/prop-firms/session-boundary";
import Decimal from "decimal.js";
import type { Prisma } from "@prisma/client";

type Report = ReturnType<typeof monitor> & {
  stage: string;
  source: string;
  notes: string[];
  specId: string | null;
  warning: number;
  critical: number;
  alerts: boolean;
  version: string | null;
  reset: number;
  fixedZone: boolean;
  ledger: string;
  open: number;
  observedEquity: string | null;
  reconcile: boolean;
  alert: string | null;
};
const asJson = (data: unknown) =>
  JSON.parse(JSON.stringify(data)) as Prisma.InputJsonValue;
export async function watch(
  userId: string,
  accountId: string,
  now = new Date(),
): Promise<Report | null> {
  const a = await prisma.propFirmAccount.findFirstOrThrow({
    where: {
      id: accountId,
      userId,
      deletedAt: null,
      userPropFirm: { userId, deletedAt: null },
    },
    include: {
      monitoring: true,
      specification: true,
      stages: { orderBy: { order: "desc" } },
    },
  });
  const stage =
    a.stages.find((s) => s.status === "ACTIVE") ??
    a.stages.find((s) => s.startDate);
  const w = a.monitoring;
  if (!stage || !w) return null;
  const s = terms.safeParse(a.specification?.snapshot).data;
  const zone = policySchema.shape.zone.safeParse(a.dailyResetTimezone).data,
    reset = (a.dailyResetHour ?? 0) * 60;
  const funded = ["MASTER_FUNDED", "PAYOUT_ELIGIBLE"].includes(stage.type);
  const p = s
    ? policyFor(s, stage.order - 1, {
        zone,
        reset,
        version: w.consistencyVersion,
        funded,
      })
    : policySchema.parse({ zone: zone ?? undefined, reset });
  p.warning = w.warning;
  p.critical = w.critical;
  const day = tradingDayKeyFor(now, p.zone ?? null, p.reset / 60);
  if (w.revision === w.evaluated && w.day === day && w.report)
    return w.report as unknown as Report;
  const [entries, manual, imports] = await Promise.all([
    prisma.accountLedgerEntry.findMany({
      where: { accountId },
      orderBy: [{ occurredAt: "asc" }, { createdAt: "asc" }, { id: "asc" }],
    }),
    prisma.tradeAccountExecution.findMany({
      where: { propFirmAccountId: accountId, userId, accountStageId: stage.id },
      include: { trade: { select: { assetSymbol: true } } },
    }),
    prisma.propFirmImportedTrade.findMany({ where: { accountId } }),
  ]);
  const inPhase = (d: Date) =>
    (stage.order === 1 || !stage.startDate || d >= stage.startDate) &&
    (!stage.completionDate || d <= stage.completionDate);
  const observed: Observation[] = [];
  const trades = new Map<
    string,
    { symbol: string; gross?: string; source: string }
  >();
  let open = 0;
  for (const t of manual) {
    if (["EXECUTED", "PARTIALLY_CLOSED"].includes(t.status)) open++;
    if (
      t.openedAt &&
      ["EXECUTED", "PARTIALLY_CLOSED", "CLOSED"].includes(t.status)
    )
      observed.push({ kind: "OPEN", at: t.openedAt, id: t.id, amount: "0" });
    trades.set(t.id, {
      symbol: t.trade.assetSymbol,
      gross: t.grossPnl?.toString(),
      source: t.isPnlEstimated ? "Estimated" : "Journal",
    });
  }
  for (const t of imports) {
    if (!inPhase(t.closedAt ?? t.openedAt)) continue;
    if (!t.closedAt) open++;
    if (inPhase(t.openedAt))
      observed.push({ kind: "OPEN", at: t.openedAt, id: t.id, amount: "0" });
    trades.set(t.id, {
      symbol: t.instrument,
      gross: t.grossPnl.toString(),
      source: "Statement",
    });
  }
  let ledger = new Decimal(0);
  for (const l of entries) {
    ledger = ledger.plus(l.amount.toString());
    if (l.stageId ? l.stageId !== stage.id : !inPhase(l.occurredAt)) continue;
    if (
      [
        "ACCOUNT_INITIALIZED",
        "STAGE_STARTING_BALANCE_RESET",
        "STAGE_FAILED",
        "STAGE_PASSED",
        "ACCOUNT_BREACHED",
      ].includes(l.eventType)
    )
      continue;
    const t = trades.get(l.sourceId ?? "");
    observed.push({
      id: l.sourceId ?? l.id,
      kind: l.eventType,
      at: l.occurredAt,
      amount: l.amount.toString(),
      instrument: t?.symbol,
      gross: t?.gross,
      source: t?.source,
    });
  }
  const result = monitor(p, stage.startingBalance.toString(), observed, now);
  const notes: string[] = [];
  if (s?.note) notes.push(s.note);
  if (!p.zone)
    notes.push(
      "Firm reset unconfirmed. UTC rows are for reference only. Confirm the server timezone in monitoring settings.",
    );
  if (s?.consistency && s.consistency !== "None" && !p.consistency)
    notes.push("Consistency formula unconfirmed · " + s.consistency);
  if (s?.maximum && !p.drawdown)
    notes.push(
      "Maximum loss requires manual review of the applicable calculation method.",
    );
  if (s?.daily && s.daily !== "None" && !p.daily)
    notes.push("Daily loss basis unconfirmed.");
  if (!s)
    notes.push(
      "Manual plan · See configured stage rules for individual limits.",
    );
  if (imports.length)
    notes.push(
      "Statement coverage may be incomplete. Check the latest import and any overlapping manual entries.",
    );
  if (manual.length)
    notes.push(
      "Journal days use recorded allocation timestamps. Check historical entries against the statement.",
    );
  if (manual.some((t) => t.isPnlEstimated))
    notes.push("Includes estimated execution P&L.");
  if (open)
    notes.push(
      "Open positions recorded. Floating P&L is not available from a live feed.",
    );
  const reconcile = !!(
    stage.status === "ACTIVE" &&
    entries.length &&
    !ledger.eq(result.balance)
  );
  if (reconcile)
    notes.push(
      "Reconcile the phase and account ledger before relying on thresholds.",
    );
  const risk = result.checks.find(
    (r) =>
      r.status === result.status &&
      ["Potential breach", "Critical", "Approaching limit"].includes(r.status),
  );
  const achievement = stage.status==="ACTIVE"&&result.checks.find((r) => r.status === "Target reached");
  const alert = reconcile
    ? "Reconciliation required"
    : result.violations.length
      ? "Potential breach · " + result.violations[0].name
      : risk
        ? risk.name + " · " + risk.status
        : result.checks.some(
              (r) => r.name === "Consistency" && r.status === "More required",
            )
          ? "Consistency · More required"
          : achievement
            ? achievement.name + " reached · Awaiting confirmation"
            : null;
  const report: Report = {
    ...result,
    stage: stage.name,
    source: imports.length
      ? manual.length
        ? "Statement + manual"
        : "Statement"
      : "Manual",
    ledger: ledger.toFixed(2),
    reconcile,
    open,
    notes,
    observedEquity: a.currentEquity?.toFixed(2) ?? null,
    specId: a.specificationId,
    warning: w.warning,
    critical: w.critical,
    alerts: w.alerts,
    version: w.consistencyVersion,
    reset: p.reset,
    fixedZone: !!s && !!policyFor(s, stage.order - 1, { funded }).zone,
    alert,
  };
  // Compare-and-set so a concurrent journal edit cannot be marked evaluated.
  await prisma.$transaction(async (tx) => {
    const updated = await tx.propWatch.updateMany({
      where: {
        accountId,
        revision: w.revision,
        OR: [
          { evaluated: { not: w.revision } },
          { day: { not: day } },
          { day: null },
        ],
      },
      data: {
        report: asJson(report),
        evaluated: w.revision,
        day,
        evaluatedAt: now,
      },
    });
    if (!updated.count) return;
    const old = w.report as unknown as Report | null;
    await tx.propWatchEvent.create({
      data: {
        accountId,
        revision: w.revision,
        kind: "evaluation",
        payload: asJson({
          stage: stage.id,
          specification: a.specificationId,
          policy: p,
          day: result.days.at(-1),
          checks: result.checks,
          violations: result.violations,
          source: report.source,
          asOf: result.asOf,
          alert: alert !== old?.alert ? alert : null,
        }),
      },
    });
  });
  return report;
}
export type { Report };

export function monitoredLevel(
  level: ReturnType<typeof import("@/domain/prop-firms/objective").objective>,
  report: Report | null,
) {
  const dd = report?.checks.find((x) => x.name === "Maximum drawdown");
  if (dd) {
    level.floor = dd.threshold === null ? null : Number(dd.threshold);
    level.room = dd.remaining === null ? null : Number(dd.remaining);
  }
  const target = report?.checks.find((x) => x.name === "Profit target");
  if (target) {
    level.amount = target.threshold == null ? null : Number(target.threshold);
    level.goal =
      target.threshold == null
        ? null
        : new Decimal(level.start).plus(target.threshold).toNumber();
    level.percent = report?.progress == null ? null : Number(report.progress);
    level.remaining =
      target.remaining == null ? null : Number(target.remaining);
  }
  return dd;
}
