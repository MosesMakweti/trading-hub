import Link from "next/link";
import { BarChart3, Images, PlaySquare, FileUp } from "lucide-react";

interface DaySummary {
  dateKey: string;
  executedTradeCount: number;
  totalRealizedR: number;
  wins: number;
  losses: number;
}

function addDays(dateKey: string, n: number) {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/**
 * Journal hero — the performance archive's entrance. Totals and the activity
 * grid are computed from the same per-day summaries the calendar below uses
 * (executed trades only; cancelled ideas never count), so nothing here can
 * disagree with the calendar.
 */
export function JournalHero({
  days,
  noteDayCount,
  todayKey,
}: {
  days: DaySummary[];
  noteDayCount: number;
  todayKey: string;
}) {
  const traded = days.filter((d) => d.executedTradeCount > 0);
  const trades = traded.reduce((s, d) => s + d.executedTradeCount, 0);
  const totalR = traded.reduce((s, d) => s + d.totalRealizedR, 0);
  const wins = traded.reduce((s, d) => s + d.wins, 0);
  const losses = traded.reduce((s, d) => s + d.losses, 0);
  const winRate = wins + losses > 0 ? (wins / (wins + losses)) * 100 : null;
  return (
    <header className="journal-intro">
      <div>
        <span className="j-label">Trading archive · All time</span>
        <h1>Journal</h1>
        <dl>
          {[
            ["Trading days", traded.length],
            ["Executed", trades],
            ["Realised", trades ? (totalR > 0 ? "+" : "") + totalR.toFixed(2) + "R" : "—"],
            ["Win rate", winRate == null ? "—" : winRate.toFixed(0) + "%"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>
                {v}
                {k === "Win rate" && winRate != null && (
                  <svg width="32" height="32" viewBox="0 0 36 36" aria-hidden="true">
                    <circle cx="18" cy="18" r="15" fill="none" stroke="#ffffff30" strokeWidth="4" />
                    <circle
                      cx="18"
                      cy="18"
                      r="15"
                      fill="none"
                      stroke="var(--tdm-lime)"
                      strokeWidth="4"
                      pathLength="100"
                      strokeDasharray={winRate + " 100"}
                      transform="rotate(-90 18 18)"
                    />
                  </svg>
                )}
              </dd>
            </div>
          ))}
        </dl>
        <p>
          {wins} wins · {losses} losses · {noteDayCount} days with notes
        </p>
      </div>
      <div className="j-activity">
        <ActivityGrid days={days} todayKey={todayKey} />
      </div>
      <details className="j-heat">
        <summary>12-week activity</summary>
        <ActivityGrid days={days} todayKey={todayKey} />
      </details>
      <nav aria-label="Journal resources">
        {(
          [
            ["Analytics", "/analytics", BarChart3],
            ["Trade gallery", "/journal/gallery", Images],
            ["Trades Album", "/trades-album", PlaySquare],
            ["Import & export", "/settings/data", FileUp],
          ] as const
        ).map(([name, href, Icon]) => (
          <Link key={String(href)} href={String(href)}>
            <Icon size={16} />
            {String(name)}
          </Link>
        ))}
      </nav>
    </header>
  );
}

/** 12 weeks × 7 days of realised R (Monday-first), like a contribution grid. */
function ActivityGrid({ days, todayKey }: { days: DaySummary[]; todayKey: string }) {
  const byDay = new Map(days.map((d) => [d.dateKey, d]));
  const weeks = 12;
  const [y, m, d] = todayKey.split("-").map(Number);
  const dow = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; // Monday = 0
  const start = addDays(todayKey, -(dow + (weeks - 1) * 7));
  const maxR = Math.max(1, ...days.map((x) => Math.abs(x.totalRealizedR)));
  const cells = Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i));
  return (
    <figure className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
      <figcaption className="mb-2 text-xs text-white/70">Activity · 12 weeks</figcaption>
      <div
        className="grid grid-flow-col grid-rows-7 gap-[3px]"
        role="group"
        aria-label="Realised R per day over the last 12 weeks"
      >
        {cells.map((k) => {
          const s = byDay.get(k);
          const future = k > todayKey;
          const r = s?.executedTradeCount ? s.totalRealizedR : null;
          const a = r == null ? 0 : 0.25 + (Math.abs(r) / maxR) * 0.75;
          return (
            <Link
              key={k}
              href={future ? "#" : `/journal/${k}`}
              aria-disabled={future}
              tabIndex={future ? -1 : undefined}
              prefetch={false}
              title={
                r == null
                  ? k
                  : `${k}: ${r > 0 ? "+" : r < 0 ? "−" : ""}${Math.abs(r).toFixed(2)}R · ${s?.executedTradeCount} trades`
              }
              className={
                future
                  ? "pointer-events-none size-3.5 rounded-[3px] bg-white/5"
                  : "size-3.5 rounded-[3px] ring-white/80 transition-transform hover:scale-125 hover:ring-1"
              }
              style={
                future
                  ? undefined
                  : {
                      background:
                        r == null
                          ? "rgb(255 255 255 / 0.12)"
                          : r > 0
                            ? `color-mix(in oklch, var(--tdm-lime) ${Math.round(a * 100)}%, transparent)`
                            : r < 0
                              ? `rgb(255 154 148 / ${a})`
                              : "rgb(255 255 255 / 0.45)",
                    }
              }
            />
          );
        })}
      </div>
      <div className="mt-2 flex items-center gap-3 text-[10px] text-white/60">
        <span className="flex items-center gap-1">
          <span className="size-2 rounded-[2px] bg-brand-lime" /> +R
        </span>
        <span className="flex items-center gap-1">
          <span className="size-2 rounded-[2px] bg-[#ff9a94]" /> −R
        </span>
        <span className="flex items-center gap-1">
          <span className="size-2 rounded-[2px] bg-white/15" /> no trades
        </span>
      </div>
    </figure>
  );
}
