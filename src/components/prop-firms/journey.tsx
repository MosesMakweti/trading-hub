import { Edit } from "./manage";
import type { PropFirmAccountDTO } from "@/types/prop-firms";
import type { Terms } from "@/domain/prop-firms/catalogue";
import { reminders, readiness } from "@/domain/prop-firms/journey";
import type { Report } from "@/server/services/prop-watch";
import { PropFirmLogo } from "./prop-firm-logo";
import Link from "next/link";
export function Journey({
  a,
  s,
  r,
  review,
  eligible,
  firm,
  logo,
}: {
  a: PropFirmAccountDTO;
  s: Terms;
  r: Report;
  review: boolean;
  eligible: boolean;
  firm: string;
  logo?: string | null;
}) {
  const stage =
    a.stages.find((x) => x.status === "ACTIVE") ??
    a.stages.filter((x) => x.startDate).at(-1);
  if (!stage || !["PASSED","ACTIVE"].includes(stage.status)|| !["ACTIVE", "FUNDED", "SUSPENDED", "PASSED"].includes(a.status))
    return null;
  const next = a.stages.find(
    (x) => x.order === stage.order + 1 && x.status === "PENDING",
  );
  const practice = a.acquisition === "VIRTUAL" && a.status !== "FUNDED";
  const funded = ["MASTER_FUNDED", "PAYOUT_ELIGIBLE"].includes(stage.type);
  const passed = stage.status === "PASSED";
  const ready = readiness(r, s);
  const title =
    a.status === "SUSPENDED"
      ? "Account suspended"
      : funded
        ? practice
          ? "Funded model · simulation"
          : a.status==="FUNDED"?"Funding confirmed by trader":eligible
            ? "Eligible by trader report"
            : "Funded model · check confirmation"
        : passed
          ? stage.name + (practice ? " · practice passed" : " · pass reported")
          : review && ready
            ? "Awaiting confirmation"
            : ready
              ? "Recorded objectives met"
              : "Phase progress";
  const brief = (
    <>
      <div className="flex items-center gap-3">
        <PropFirmLogo name={firm} logoUrl={logo} />
        <div>
          {firm} · {a.displayName}
          <p>
            {s.name} · {a.accountCurrency}{" "}
            {a.accountSize.toLocaleString("en-US")}
          </p>
        </div>
      </div>
      <h2 className="text-xl font-semibold motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1">
        {title}
      </h2>
      <p>
        {stage.name} ·{" "}
        {stage.completionDate?.slice(0, 10) ?? stage.startDate?.slice(0, 10)} ·
        Start {stage.startingBalance} · {passed ? "Final" : "Balance"}{" "}
        {r.balance} · Trading P&L {r.net} ·{" "}
        {r.days.filter((x) => x.active).length} active days
      </p>
      <small>
        {r.checks.map((x) => x.name + " · " + x.status).join(" / ") ||
          "Review manually"}{" "}
        · Confirm floating losses and restrictions separately.
      </small>
    </>
  );
  function action(step: string, label: string, auto = false) {
    const external = step === "fund" || (step === "pass" && !practice);
    return (
      <Edit
        key={stage!.id + step}
        id={a.id}
        op="journey"
        initial={auto}
        label={label}
        confirm={label}
        help="Trader record only. This action does not contact a firm or purchase a product."
      >
        {brief}
        <input type="hidden" name="step" value={step} />
        <input type="hidden" name="phase" value={stage!.id} />
        {step === "activate" && (
          <>
            <b>
              {stage!.name} → {next?.name}
            </b>
            <p>
              Target {s.phases[stage!.order - 1]?.target} →{" "}
              {s.phases[stage!.order]?.target} · Balance resets to{" "}
              {next?.startingBalance}
            </p>
            <p>
              Shared terms · Daily {s.daily ?? "—"} · Maximum {s.maximum ?? "—"}{" "}
              · Minimum {s.minimum ?? "—"} · Consistency {s.consistency ?? "—"}
            </p>
            <label>
              Activation
              <select name="mode">
                <option value="manual">Manually confirmed</option>
                {!practice && (
                  <option value="automatic">
                    Firm already activated automatically
                  </option>
                )}
              </select>
            </label>
          </>
        )}
        {step === "fund" && (
          <>
            <label>
              Funded starting balance · {a.accountCurrency}
              <input
                required
                name="starting" defaultValue={stage!.startingBalance} readOnly={funded}
                type="number"
                min="0.01"
                step=".01"
              />
            </label>
            <p>
              Split {s.split ?? "Unconfirmed"} · First payout{" "}
              {s.first ?? "Unconfirmed"}
            </p>
            <p>
              {s.rules
                ?.filter((x) => x.phase === "Funded")
                .map((x) => x.label + " " + x.value)
                .join(" · ") ||
                "Confirm funded rules directly. Evaluation limits do not carry over."}
            </p>
          </>
        )}
        {external && (
          <label>
            Firm confirmation reference
            <input name="reason" required maxLength={500} />
          </label>
        )}
        <aside className="rounded-xl border border-blue-400/30 bg-blue-500/10 p-4">
          {step === "fund" || funded
            ? reminders.funded
            : practice
              ? reminders.practice
              : reminders.pass}{" "}
          <Link className="workspace-action" href="/today">
            Review today’s plan
          </Link>
        </aside>
        <label>
          <input name="confirm" type="checkbox" required />
          {external
            ? " I received external confirmation for this account."
            : " I checked the relevant rules and confirm this record."}
        </label>
      </Edit>
    );
  }
  return (
    <section className="pa-panel bg-linear-to-br from-blue-600/15 to-transparent">
      {brief}
      {(funded || passed) && (
        <p>{funded ? reminders.funded : reminders.pass}</p>
      )}
      {funded && (
        <p>
          Split {s.split ?? "—"} · First payout {s.first ?? "—"} · {s.frequency}
        </p>
      )}
      <div className="pa-row">
        {a.status === "SUSPENDED" ? (
          action("resume", "Resume account")
        ) : passed ? (
          next ? (
            action("activate", "Continue to " + next.name)
          ) : (
            action("fund", "Record external funding")
          )
        ) : (
          <>
            {funded&&a.status==="ACTIVE"&&action("fund","Record external funding")}
            {!funded &&
              ready &&
              !review &&
              action("review", "Review achievement", true)}
            {!funded &&
              (!practice || (review && ready)) &&
              action(
                "pass",
                practice ? "Confirm practice pass" : "Record firm pass",
              )}
            {funded &&
              !practice &&
              !eligible &&
              action("eligible", "Confirm payout eligibility")}
            <details>
              <summary>Manage lifecycle</summary>
              {action("suspend", "Suspend")}
              {action("fail", "Record failure")}
              {action("close", "Close account")}
            </details>
          </>
        )}
        <Link href="?tab=rules">Review rules</Link>
        <Link href="?tab=consistency">Performance report</Link>
        <Link href="/prop-firms">Portfolio</Link>
      </div>
    </section>
  );
}
