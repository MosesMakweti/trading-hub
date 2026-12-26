"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useDashboardPrivacy, PrivacyModeToggle } from "@/components/dashboard/privacy-mode";
import { ChartNoAxesCombined, EyeOff } from "lucide-react";

export type Report = { title: string; ids: string[]; body: ReactNode };

export function Reports({
  reports,
  hero,
  controls,
  dateControl,
  range,
}: {
  reports: Report[];
  hero: ReactNode;
  controls: ReactNode;
  dateControl: ReactNode;
  range: string;
}) {
  const [index, setIndex] = useState(0);
  const hidden = useDashboardPrivacy();
  const region = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function restore() {
      const id = location.hash.slice(1);
      const i = reports.findIndex((report) => report.ids.includes(id));
      setIndex(i < 0 ? 0 : i);
      if (i >= 0 && !hidden)
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, [reports, hidden]);
  function change(i: number) {
    setIndex(i);
    window.history.replaceState(null, "", "#" + reports[i].ids[0]);
    requestAnimationFrame(() => {
      region.current?.focus({ preventScroll: true });
      region.current?.scrollIntoView({ block: "start" });
    });
  }
  const current = reports[index] ?? reports[0];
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
          <div className="report-scope">
            {dateControl}
            {current.title !== "Trades" && controls}
          </div>
          {hero && <div>{hero}</div>}
          <nav aria-label="Analytics sections" className="report-nav">
            <label>
              Report
              <select value={current.title} onChange={(e) => change(e.target.selectedIndex)}>
                {reports.map((r) => (
                  <option key={r.title}>{r.title}</option>
                ))}
              </select>
            </label>
            {reports.map((report, i) => (
              <button key={report.title} aria-pressed={current === report} onClick={() => change(i)}>
                {report.title}
              </button>
            ))}
          </nav>
          <div className="report-content" ref={region} tabIndex={-1} role="region" aria-label={current.title}>
            {current.body}
          </div>
        </>
      )}
    </div>
  );
}
