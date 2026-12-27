"use client";
import { useEffect, type ReactNode } from "react";
import { useDashboardPrivacy, PrivacyModeToggle } from "@/components/dashboard/privacy-mode";
import { ChartNoAxesCombined, EyeOff } from "lucide-react";

export type Report = { title: string; ids: string[]; body: ReactNode };

export function Reports({
  reports,
  hero,
  dateControl,
  range,
}: {
  reports: Report[];
  hero: ReactNode;
  dateControl: ReactNode;
  range: string;
}) {
  const hidden = useDashboardPrivacy();
  // Privacy mode defers mounting the reports until after the initial fragment scroll.
  useEffect(() => {
    if (hidden) return;
    const id = window.location.hash.slice(1);
    if (!reports.some((report) => report.ids.includes(id))) return;
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    return () => cancelAnimationFrame(frame);
  }, [reports, hidden]);
  return (
    <div className="reports">
      <header className="section-row">
        <h1>
          <ChartNoAxesCombined aria-hidden />
          Analytics
        </h1>
        <div className="report-period">
          <span>{range}</span>
          <PrivacyModeToggle />
        </div>
      </header>
      {hidden ? (
        <div className="glass panel report-private">
          <EyeOff aria-hidden />
          <h2>Privacy mode</h2>
          <p>Disable privacy mode to view account filters, charts and results.</p>
        </div>
      ) : (
        <>
          <div className="report-scope">{dateControl}</div>
          {hero && <div>{hero}</div>}
          {reports.map((report) => (
            <section key={report.ids[0]} className="report-content" aria-label={report.title}>
              {report.body}
            </section>
          ))}
        </>
      )}
    </div>
  );
}
