import type { Report } from "@/server/services/prop-watch";
import type { Terms } from "./catalogue";
export function readiness(report: Report | null, s?: Terms) {
  if (
    !report ||
    report.open ||
    report.reconcile ||
    report.violations.length ||
    !s
  )
    return false;
  const met = (name: string) =>
    report.checks.some((x) => x.name === name && x.status === "Target reached");
  return (
    met("Profit target") &&
    (!s.minimum || s.minimum === "None" || met("Minimum days")) &&
    (!s.consistency ||
      s.consistency === "None" ||
      report.checks.some(
        (x) => x.name === "Consistency" && x.status === "Healthy",
      )) &&
    !report.checks.some((x) =>
      [
        "Critical",
        "Potential breach",
        "Recorded violation",
        "Approaching limit",
      ].includes(x.status),
    )
  );
}
export const reminders = {
  pass:process.env.PROP_REMINDER_PASS || "Keep your risk unchanged. Review the trades that worked, then write tomorrow’s plan before starting the next phase.",
  funded:process.env.PROP_REMINDER_FUNDED ||
    "Protect the account. Access to capital doesn’t change your risk budget. Check loss limits before your next entry.",
  practice:process.env.PROP_REMINDER_PRACTICE ||
    "Repeat the process under the next rules. Keep position size disciplined and stop when your plan says to stop.",
};
