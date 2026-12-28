"use client";
import { useState } from "react";
import { PropFirmLogo } from "./prop-firm-logo";
import { Edit } from "./manage";
import type { PropFirmAccountDTO } from "@/types/prop-firms";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
export function Timeline({
  items,
}: {
  items: { time: string; label: string }[];
}) {
  const [filter, set] = useState("");
  const visible = items.filter((x) =>
    (x.time + " " + x.label).toLowerCase().includes(filter.toLowerCase()),
  );
  return (
    <details>
      <summary>Account history · {items.length}</summary>
      <input
        aria-label="Search activity"
        className="mt-3 w-full rounded-lg border p-3"
        placeholder="Search date, phase or activity"
        value={filter}
        onChange={(e) => set(e.target.value)}
      />
      {visible.length === 0 && <p>No matching activity</p>}
      {visible.map((e, i) => (
        <div key={i} className="pa-row">
          <time>{e.time}</time>
          <span>{e.label}</span>
        </div>
      ))}
    </details>
  );
}
export function Personal({ a }: { a: PropFirmAccountDTO }) {
  return (
    <Edit
      label="Record personal milestone"
      id={a.id}
      op="personal"
      help="Personal achievements are separate from firm-issued documents."
    >
      <label>
        Achievement
        <input name="title" required maxLength={100} />
      </label>
      <label>
        Phase
        <select name="phase">
          {a.stages
            .filter((s) => s.startDate)
            .map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
        </select>
      </label>
    </Edit>
  );
}
export function Awards({
  a,
  company,
  logo,
}: {
  a: PropFirmAccountDTO;
  company: string;
  logo: string | null;
}) {
  const records = a.milestones.filter(
    (m) =>
      [
        "PHASE_PASSED",
        "FUNDED_ACHIEVED",
        "PAYOUT_RECEIVED",
        "SCALING_MILESTONE",
      ].includes(m.type) ||
      (m.type === "CUSTOM" && m.description === "Personal achievement"),
  );
  const [notice, set] = useState("");
  if (!records.length) return null;
  return (
    <section className="my-4 grid gap-3 sm:grid-cols-2">
      {records.map((m) => {
        const phase = a.stages.find((s) => s.id === m.stageId);
        const label = m.title ?? m.type.replaceAll("_", " ");
        const date = m.achievedAt.slice(0, 10);
        const identity = [
          company,
          a.displayName,
          a.modelName,
          phase?.name,
          a.accountCurrency + " " + a.accountSize.toLocaleString("en-US"),
        ]
          .filter(Boolean)
          .join(" · ");
        const text = [
          label,
          identity,
          date,
          "Traditorium achievement · trader records only · not a firm-issued certificate",
        ].join("\n");
        return (
          <article className="pa-panel" key={m.id}>
            <div className="pa-row">
              <PropFirmLogo name={company} logoUrl={logo} />
              <span>
                {a.displayName} · {date}
              </span>
            </div>
            <strong>{label}</strong>
            <small>{identity} · Traditorium · Unverified</small>
            <div className="pa-row">
              <Dialog>
                <DialogTrigger className="pa-btn">
                  View achievement
                </DialogTrigger>
                <DialogContent className="max-h-[90dvh] overflow-y-auto">
                  <DialogTitle>Traditorium achievement</DialogTitle>
                  <DialogDescription>
                    Personal record · not issued or verified by {company}
                  </DialogDescription>
                  <div className="award-sheet rounded-2xl border border-white/20 bg-radial-[at_80%_0%] from-[#1558c9] to-[#030407] p-7 text-white">
                    <PropFirmLogo name={company} logoUrl={logo} />
                    <p className="mt-6 text-xs tracking-widest text-[#d4ff24]">
                      TRADITORIUM / ACHIEVEMENT
                    </p>
                    <h2 className="my-5 text-3xl font-semibold">{label}</h2>
                    <p>{identity}</p>
                    <p>{date}</p>
                    <p>{m.description}</p>
                    <p className="mt-8 text-xs">
                      Personal trading record · Not issued or verified by the
                      firm
                    </p>
                  </div>
                  <button className="pa-btn" onClick={() => window.print()}>
                    Print / save PDF
                  </button>
                  <button
                    className="pa-btn"
                    onClick={async () => {
                      try {
                        if (navigator.share) await navigator.share({ text });
                        else {
                          await navigator.clipboard.writeText(text);
                          set("Copied");
                        }
                      } catch {
                        set("Sharing cancelled or unavailable");
                      }
                    }}
                  >
                    Share summary
                  </button>
                  <span role="status">{notice}</span>
                </DialogContent>
              </Dialog>
              <Link
                href={
                  "/prop-firms/" +
                  a.userPropFirmId +
                  "/accounts/" +
                  a.id +
                  "?tab=documents"
                }
              >
                Attach evidence ↗
              </Link>
            </div>
          </article>
        );
      })}
    </section>
  );
}
