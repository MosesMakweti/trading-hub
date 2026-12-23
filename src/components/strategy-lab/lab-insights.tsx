import Link from "next/link";
import { ArrowUpRight, Activity, FlaskConical } from "lucide-react";
import type { StrategyDTO } from "@/types/strategies";
import type { StrategyPerformanceSummary } from "@/domain/performance/strategy-performance";

export type LabStrategy = StrategyDTO & {
  frames: string[];
  models: string[];
  stats: StrategyPerformanceSummary;
  results: { name: string; average: number | null; count: number }[];
};
function metric(value: number | null, unit = "") {
  return value == null ? "—" : Number.isFinite(value) ? value.toFixed(unit === "%" ? 1 : 2) + unit : "∞";
}
export function LabSnapshot({ strategy: s }: { strategy: LabStrategy }) {
  const p = s.stats;
  return (
    <section className="lab-sheet lab-results" aria-label="Performance snapshot">
      <div className="lab-kicker">
        <Activity size={15} />
        Performance · All time
      </div>
      <h3 className="truncate text-sm text-muted-foreground">{s.name}</h3>
      <div className="flex items-center gap-4 my-5">
        <div className="lab-dial" style={{ background: "conic-gradient(var(--tdm-lime) " + (p.winRate ?? 0) + "%, #272d39 0)" }}>
          <div>
            <strong>{metric(p.winRate, "%")}</strong>Win rate
          </div>
        </div>
        <dl className="flex-1 space-y-2">
          {[
            ["Trades", p.totalTrades],
            ["Average R", metric(p.averageRR, "R")],
            ["Expectancy", metric(p.expectancy, "R")],
            ["Profit factor", metric(p.profitFactor)],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-2 text-xs">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="font-medium tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      {s.results.length ? (
        <>
          <div className="lab-kicker mb-2">Setup · Trades / Avg R</div>
          {s.results.slice(0, 3).map((r) => (
            <div key={r.name} className="flex justify-between gap-3 py-1 text-xs">
              <span className="truncate">{r.name}</span>
              <span className="shrink-0">
                {r.count} / {metric(r.average, "R")}
              </span>
            </div>
          ))}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          {p.totalTrades ? "No recorded setup results yet." : "Link executed trades in the Journal to track this strategy."}
        </p>
      )}
      <Link className="lab-link mt-4" href={"/strategy-lab/" + s.id + "?section=performance"}>
        Full performance <ArrowUpRight size={14} />
      </Link>
    </section>
  );
}
export function Research({ items }: { items: LabStrategy[] }) {
  const work = items.filter((s) => s.status === "DRAFT" || s.status === "TESTING");
  return (
    <section className="lab-sheet">
      <div className="lab-kicker mb-4">
        <FlaskConical size={15} />
        Research & development
      </div>
      <h3 className="text-lg font-medium">{work.length ? "In development" : "Recent updates"}</h3>
      {(work.length ? work : items).slice(0, 5).map((s) => (
        <Link key={s.id} className="lab-row" href={"/strategy-lab/" + s.id + (s.models.length ? "" : "?section=setup-types")}>
          <span className="min-w-0">
            <b className="block truncate font-medium">{s.name}</b>
            <small>
              {!s.models.length
                ? "Define setup models"
                : s.status === "TESTING"
                  ? "Testing"
                  : s.status === "DRAFT"
                    ? "Draft"
                    : "Updated"}{" "}
              · {s.updatedAt.slice(0, 10)}
            </small>
          </span>
          <ArrowUpRight size={16} />
        </Link>
      ))}
    </section>
  );
}
