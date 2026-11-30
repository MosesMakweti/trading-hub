/**
 * Period P&L rollups over the Performance Account's daily ledger (the same
 * `listDailyPnl` entries the Dashboard calendar uses). Pure: no I/O. A day
 * key is the trader's own calendar date ("YYYY-MM-DD"); weeks start Monday.
 */
export interface DailyPnlLike {
  dateKey: string;
  pnl: number;
  tradeCount: number;
}

export interface PeriodTotal {
  pnl: number;
  trades: number;
  /** Days in the period that have at least one trade. */
  activeDays: number;
}

function addDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** Monday of the week containing `dateKey`. */
export function weekStartOf(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sunday
  return addDays(dateKey, -((dow + 6) % 7));
}

function total(entries: DailyPnlLike[], from: string, to: string): PeriodTotal {
  let pnl = 0;
  let trades = 0;
  let activeDays = 0;
  for (const e of entries) {
    if (e.dateKey < from || e.dateKey > to) continue;
    pnl += e.pnl;
    trades += e.tradeCount;
    if (e.tradeCount > 0) activeDays += 1;
  }
  return { pnl, trades, activeDays };
}

export function periodTotals(entries: DailyPnlLike[], todayKey: string): { today: PeriodTotal; week: PeriodTotal; month: PeriodTotal } {
  return {
    today: total(entries, todayKey, todayKey),
    week: total(entries, weekStartOf(todayKey), todayKey),
    month: total(entries, `${todayKey.slice(0, 7)}-01`, todayKey),
  };
}

/** The last `n` calendar days ending today, zero-filled (for a sparkline). */
export function recentDailySeries(entries: DailyPnlLike[], todayKey: string, n = 30): { dateKey: string; pnl: number }[] {
  const byDay = new Map(entries.map((e) => [e.dateKey, e.pnl]));
  return Array.from({ length: n }, (_, i) => {
    const dateKey = addDays(todayKey, i - (n - 1));
    return { dateKey, pnl: byDay.get(dateKey) ?? 0 };
  });
}
