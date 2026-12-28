import type { Report } from "@/server/services/prop-watch";
import { Edit } from "./manage";
export function WatchPanel({
  r,
  id,
  c,
  one,
  view,
}: {
  r: Report | null;
  id: string;
  c: string;
  one: boolean;
  view: "overview" | "rules" | "days" | "trades";
}) {
  if (!r) return <p>No phase history available.</p>;
  const day = r.days.at(-1)!;
  if (view === "trades")
    return (
      <details>
        <summary>Phase ledger · {r.trades.length} results</summary>
        {r.trades
          .slice()
          .reverse()
          .map((t, i) => (
            <div className="pa-row tabular-nums" key={i}>
              <time>{t.at.slice(0, 16).replace("T", " ")} UTC</time>
              <b>
                {t.symbol} · {t.source}
              </b>
              <span>Net {t.net}</span>
              <span>Day to date {t.daily}</span>
              <span>
                Balance {t.balance} {c}
              </span>
            </div>
          ))}
      </details>
    );
  const summary = view === "overview";
  return (
    <article className="pa-panel tabular-nums">
      <div className="pa-row">
        <b>
          {r.stage} · {r.source}
        </b>
        <strong
          className={
            r.violations.length || r.status === "Critical"
              ? "text-red-500"
              : "text-foreground"
          }
        >
          {r.reconcile ? "Check ledger" : r.status}
        </strong>
      </div>
      <small>
        Calculated {r.asOf.slice(0, 19).replace("T", " ")} UTC · Closed trades
        and adjustments only. Firm equity may differ.
      </small>
      {summary && (
        <>
          <div className="pa-row">
            <span>
              Phase net{" "}
              <b>
                {r.net} {c}
              </b>
            </span>
            <span>Day open {day.start}</span>
            <span>Today {day.profit}</span>
            <span>Open records {r.open}</span>
          </div>
          <Edit
            id={id}
            op="watch"
            label="Monitoring settings"
            help="Set alerts by percentage of loss allowance used. Published reset schedules take precedence."
          >
            <label>
              Warning %
              <input name="warning" type="number" defaultValue={r.warning} />
            </label>
            <label>
              Critical %
              <input name="critical" type="number" defaultValue={r.critical} />
            </label>
            <label>
              In-app alerts
              <select name="alerts" defaultValue={r.alerts ? "on" : "off"}>
                <option>on</option>
                <option>off</option>
              </select>
            </label>
            {!r.fixedZone && (
              <>
                <label>
                  Firm timezone
                  <input
                    name="zone"
                    placeholder="Unconfirmed"
                    defaultValue={r.zone.includes("only") ? "" : r.zone}
                  />
                </label>
                <label>
                  Local reset hour
                  <input
                    name="hour"
                    type="number"
                    min="0"
                    max="23"
                    defaultValue={Math.floor(r.reset / 60)}
                  />
                </label>
              </>
            )}
            {one && (
              <label>
                Best Day Rule · confirm from agreement
                <select name="version" defaultValue={r.version ?? ""}>
                  <option value="">Unconfirmed</option>
                  <option value="net">Net profit</option>
                  <option value="positive">Positive days only</option>
                </select>
              </label>
            )}
          </Edit>
        </>
      )}
      <p>
        Session {r.today} · {r.zone} · reset{" "}
        {String(Math.floor(r.reset / 60)).padStart(2, "0")}:
        {String(r.reset % 60).padStart(2, "0")}
      </p>
      {r.notes.map((n) => (
        <p key={n}>{n}</p>
      ))}
      {r.checks
        .filter(
          (x) =>
            view === "rules" ||
            ["Minimum days", "Consistency"].includes(x.name) !== summary,
        )
        .map((x) => {
          const unit = x.unit === "currency" ? c : x.unit;
          return (
            <details key={x.name} open={!summary}>
              <summary>
                {x.name} · {x.status} ·{" "}
                {x.name === "Consistency" ? "Additional profit" : x.proxy?"Balance-only room":"Remaining"}{" "}
                {x.remaining ?? "—"} {unit === "%" ? c : unit}
              </summary>
              <div className="pa-row">
                <span>
                  Measured {x.value ?? "—"} {unit}
                </span>
                <span>
                  {x.name.includes("loss") || x.name.includes("drawdown")
                    ? "Floor"
                    : "Threshold"}{" "}
                  {x.threshold ?? "—"} {unit}
                </span>
              </div>
              <p>{x.explanation}</p>
            </details>
          );
        })}
      {view === "rules" && (
        <>
          <p>Other restrictions require manual verification with the firm.</p>
          {r.violations.map((v) => (
            <p key={v.at + v.name}>
              {v.at} · {v.name} · {v.status} · {v.value} vs {v.floor} {c}
            </p>
          ))}
        </>
      )}
      {view === "days" && (
        <>
          <div className="pa-row">
            <b>
              Phase profit {r.net} {c}
            </b>
            <span>Best day {r.best ?? "—"}</span>
            <span>Profitable days {r.profitable}</span>
          </div>
          {!r.checks.some((x) => x.name === "Consistency") && (
            <p>No confirmed consistency formula for this phase.</p>
          )}
          {r.days
            .slice()
            .reverse()
            .map((d) => (
              <div className="pa-row" key={d.date}>
                <time>{d.date}</time>
                <b>
                  {d.profit} {c}
                </b>
                <span>Close {d.end}</span>
                <span>Peak {d.peak ?? "—"}</span>
                <span>Daily floor {d.dailyFloor ?? "—"}</span>
                <span>Overall floor {d.floor ?? "—"}</span>
              </div>
            ))}
        </>
      )}
    </article>
  );
}
