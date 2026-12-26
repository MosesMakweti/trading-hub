import Link from "next/link";
import {
  ArrowUpRight,
  Database,
  FlaskConical,
  Landmark,
  ScanLine,
  History,
} from "lucide-react";
import { requireUser } from "@/server/guards";
import { prisma } from "@/server/db";
import { listSimAccountSummaries } from "@/server/services/simulation/sim-state.service";
import { SimulationNav } from "@/components/simulation/simulation-nav";
import { SimAccountCard } from "@/components/simulation/account-card";
import { ResearchHeader } from "@/components/simulation/research-header";
import { ButtonLink } from "@/components/backtesting/button-link";

export default async function BacktestingHomePage() {
  const user = await requireUser();
  const [accounts, legacy, datasets] = await Promise.all([
    listSimAccountSummaries(user.id),
    prisma.backtestRun.count({ where: { userId: user.id } }),
    prisma.historicalDataset.count({
      where: { userId: user.id, status: "READY" },
    }),
  ]);
  const active = accounts.filter(
    (a) => !a.archived && (a.status === "ACTIVE" || a.status === "CREATED"),
  );
  const history = accounts.filter(
    (a) => !a.archived && a.status !== "ACTIVE" && a.status !== "CREATED",
  );
  const lab = accounts.filter((a) => a.product === "STRATEGY_LAB");
  const prop = accounts.filter((a) => a.product === "PROP_FIRM");
  const paths = [
    {
      icon: FlaskConical,
      title: "Strategy Lab",
      href: "lab",
      detail:
        lab.length +
        " tests · " +
        lab.filter((a) => a.status === "ACTIVE" && !a.archived).length +
        " active",
    },
    {
      icon: ScanLine,
      title: "Studies",
      href: "lab/studies",
      detail: "Compare setup variations",
    },
    {
      icon: Landmark,
      title: "Prop Firm Simulator",
      href: "prop",
      detail:
        prop.length +
        " accounts · " +
        prop.filter(
          (a) => a.kind === "FUNDED" && a.status === "ACTIVE" && !a.archived,
        ).length +
        " funded",
    },
    {
      icon: History,
      title: "Legacy runs",
      href: "legacy",
      detail: legacy + " saved runs",
    },
  ];
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <ResearchHeader
        title="Backtesting"
        description="Replay historical markets and test decisions separately from your live journal."
        actions={
          <ButtonLink
            href={datasets ? "/backtesting/lab" : "/backtesting/data"}
          >
            {datasets ? "New backtest" : "Import market data"} <ArrowUpRight />
          </ButtonLink>
        }
      />
      <SimulationNav />
      <div className="bt-home">
        <section className="min-w-0 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2>
              In progress <small>{active.length}</small>
            </h2>
            <Link className="text-sm text-primary" href="/backtesting/sessions">
              Manage sessions →
            </Link>
          </div>
          {active.length ? (
            <div className="bt-active">
              {active.slice(0, 6).map((a) => (
                <SimAccountCard key={a.id} account={a} />
              ))}
            </div>
          ) : (
            <div className="bt-start">
              <span className="bt-kicker">
                {datasets ? "Data available" : "Historical data required"}
              </span>
              <h2>
                {datasets
                  ? "Choose a test to begin"
                  : "Prepare your first replay"}
              </h2>
              <p>
                {datasets
                  ? "Select a strategy, choose a period and set your simulated balance."
                  : "Import a one-minute MT5 export for each instrument. Higher timeframes are built from those bars."}
              </p>
              <div className="flex gap-2 flex-wrap">
                <ButtonLink
                  href={datasets ? "/backtesting/lab" : "/backtesting/data"}
                >
                  {datasets ? "Start a backtest" : "Import M1 data"}
                </ButtonLink>
                <ButtonLink variant="outline" href="/backtesting/prop">
                  Start a challenge
                </ButtonLink>
              </div>
            </div>
          )}
          {history.length > 0 && (
            <>
              <h2>Recent outcomes</h2>
              <div className="grid gap-3 xl:grid-cols-2">
                {history.slice(0, 4).map((a) => (
                  <SimAccountCard key={a.id} account={a} />
                ))}
              </div>
            </>
          )}
          <Link href="/backtesting/sessions" className="bt-link">
            <History />
            <span>
              Session library
              <small>Rename, duplicate or restore saved work</small>
            </span>
            <ArrowUpRight />
          </Link>
        </section>
        <aside className="space-y-4">
          <h2>Research tools</h2>
          <div className="bt-tools">
            {paths.map(({ icon: Icon, title, detail, href }) => (
              <Link
                className="bt-link"
                key={href}
                href={"/backtesting/" + href}
              >
                <Icon />
                <span>
                  {title}
                  <small>{detail}</small>
                </span>
                <ArrowUpRight />
              </Link>
            ))}
          </div>
          <Link className="bt-link" href="/backtesting/data">
            <Database />
            <span>
              Historical data
              <small>{datasets} ready · Manage MT5 imports</small>
            </span>
            <ArrowUpRight />
          </Link>
        </aside>
      </div>
    </div>
  );
}
