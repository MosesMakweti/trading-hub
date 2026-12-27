"use client";

import { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { fmtR } from "@/lib/analytics-format";
import "./report-visuals.css";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", signDisplay: "exceptZero" });
const sweep = { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const };
const colors = ["var(--arc-win)", "var(--arc-loss)", "var(--arc-flat)"];

export function ArcGauge({
  value,
  limit,
  label,
  format = "r",
}: {
  value: number | null;
  limit: number;
  label: string;
  format?: "r" | "percent";
}) {
  const uid = useId();
  const reduce = useReducedMotion();
  const fraction = value == null ? 0 : Math.max(0, Math.min(value / limit, 1));
  const angle = Math.PI * (1 - fraction);
  const unit = format === "r" ? "R" : "%";
  const display = value == null ? "—" : format === "r" ? fmtR(value) : value.toFixed(0) + "%";
  return (
    <svg
      className="arc-gauge"
      viewBox="0 0 220 132"
      role="img"
      aria-label={label + " " + display + " on a scale from 0 to " + limit + unit}
    >
      <defs>
        <linearGradient id={uid}>
          <stop stopColor="#1558c9" />
          <stop offset=".5" stopColor="#4faaff" />
          <stop offset="1" stopColor="var(--arc-win)" />
        </linearGradient>
      </defs>
      <g fill="none" strokeWidth="13" strokeLinecap="round">
        <path d="M23 105 A87 87 0 0 1 197 105" stroke="var(--arc-base)" />
        {fraction > 0 && (
          <motion.path
            d="M23 105 A87 87 0 0 1 197 105"
            stroke={`url(#${uid})`}
            initial={reduce ? false : { pathLength: 0 }}
            whileInView={{ pathLength: fraction }}
            viewport={{ once: true }}
            transition={reduce ? { duration: 0 } : sweep}
          />
        )}
      </g>
      <g stroke="currentColor">
        {Array.from({ length: 41 }, (_, i) => (
          <line
            key={i}
            x1="110"
            x2="110"
            y1="31"
            y2={i % 5 === 0 ? 39 : 35}
            opacity={i % 5 === 0 ? 0.65 : 0.25}
            transform={`rotate(${i * 4.5 - 90} 110 105)`}
          />
        ))}
      </g>
      {value != null && (
        <motion.circle
          cx={110 + 87 * Math.cos(angle)}
          cy={105 - 87 * Math.sin(angle)}
          r="5"
          fill="white"
          stroke="#123979"
          strokeWidth="2"
          initial={reduce ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={reduce ? { duration: 0 } : { delay: 0.3 }}
        />
      )}
      <g textAnchor="middle" fill="currentColor">
        <text x="110" y="96" fontWeight="650" fontSize={display.length > 7 ? 19 : 26}>
          {display}
        </text>
        <text x="23" y="128" fontSize="11">
          0{unit}
        </text>
        <text x="197" y="128" fontSize="11">
          {limit}
          {unit}
        </text>
      </g>
    </svg>
  );
}

function OutcomeWheel({ counts, rate }: { counts: [number, number, number]; rate: number | null }) {
  const [selected, select] = useState<number | null>(null);
  const [hover, preview] = useState<number | null>(null);
  const active = hover ?? selected;
  const total = counts.reduce((s, n) => s + n, 0);
  const reduce = useReducedMotion();
  const names = ["Wins", "Losses", "Breakeven"];
  const share = (n: number) => (total ? ((100 * n) / total).toFixed(1) + "%" : "—");
  return (
    <div className="wheel-body" onMouseLeave={() => preview(null)}>
      <div className="wheel-face">
        <svg viewBox="0 0 140 140" aria-hidden="true">
          <circle
            cx="70"
            cy="70"
            r="65"
            stroke="currentColor"
            opacity=".32"
            strokeDasharray="1 5.8"
            fill="none"
            strokeWidth="4"
          />
          <g transform="rotate(-90 70 70)" fill="none" strokeWidth="15">
            <circle cx="70" cy="70" r="52" stroke="var(--arc-base)" />
            {counts.map((n, i) => {
              if (!n) return null;
              const circumference = 104 * Math.PI,
                size = (circumference * n) / total,
                start = (circumference * counts.slice(0, i).reduce((a, b) => a + b, 0)) / total;
              const gap = n === total ? 0 : Math.min(3, size * 0.12);
              return (
                <motion.circle
                  key={i}
                  cx="70"
                  cy="70"
                  r="52"
                  stroke={colors[i]}
                  strokeDashoffset={-start - gap / 2}
                  initial={reduce ? false : { strokeDasharray: "0 330" }}
                  whileInView={{ strokeDasharray: `${size - gap} 330` }}
                  viewport={{ once: true }}
                  transition={reduce ? { duration: 0 } : sweep}
                  strokeWidth={active === i ? 19 : 15}
                  opacity={active == null || active === i ? 1 : 0.32}
                  onMouseEnter={() => preview(i)}
                  onMouseLeave={() => preview(null)}
                  onClick={() => select(selected === i ? null : i)}
                  style={{ cursor: "pointer" }}
                />
              );
            })}
          </g>
        </svg>
        <div>
          <b>{active == null ? (rate == null ? "—" : rate.toFixed(1) + "%") : share(counts[active])}</b>
          <small>{active == null ? "Win rate" : names[active]}</small>
        </div>
      </div>
      <div className="wheel-key">
        {names.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={selected === i}
            data-active={active === i}
            aria-label={name + ", " + counts[i] + ", " + share(counts[i])}
            onMouseEnter={() => preview(i)}
            onMouseLeave={() => preview(null)}
            onClick={() => select(selected === i ? null : i)}
          >
            <i style={{ background: colors[i] }} />
            {name}
            <b>{counts[i]}</b>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ComparisonBar({ fraction, color }: { fraction: number; color: string }) {
  const reduce = useReducedMotion();
  return (
    <div className="comparison-track" aria-hidden>
      <motion.div
        style={{ background: color, transformOrigin: "left" }}
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: fraction }}
        viewport={{ once: true }}
        transition={reduce ? { duration: 0 } : sweep}
      />
    </div>
  );
}

export function ReportVisuals({
  winner,
  loser,
  factor,
  rate,
  counts,
  profit,
  loss,
  gains,
  losses,
}: {
  winner: number | null;
  loser: number | null;
  factor: number | null;
  rate: number | null;
  counts: [number, number, number];
  profit: number;
  loss: number;
  gains: number;
  losses: number;
}) {
  const [gross, setGross] = useState(false);
  const amounts = [gains ? profit / (gross ? 1 : gains) : null, losses ? loss / (gross ? 1 : losses) : null];
  const peak = Math.max(...amounts.map((v) => Math.abs(v ?? 0))) || 1;
  return (
    <div className="report-visuals">
      <div className="visual-row">
        <article>
          <header>
            Avg win RR <small>PF {factor?.toFixed(2) ?? "—"}</small>
          </header>
          <ArcGauge value={winner} limit={Math.max(3, Math.ceil(winner ?? 0))} label="Average winning R" />
          <footer>
            Avg loss <b>{fmtR(loser)}</b>
          </footer>
        </article>
        <article>
          <header>
            Trade outcomes <small>Finalised R</small>
          </header>
          <OutcomeWheel counts={counts} rate={rate} />
        </article>
        <article>
          <header>
            Win / loss <small>USD</small>
          </header>
          <div className="amount-mode" role="group" aria-label="Win and loss amounts">
            {["Average", "Gross"].map((label, i) => (
              <button key={label} type="button" aria-pressed={gross === !!i} onClick={() => setGross(!!i)}>
                {label}
              </button>
            ))}
          </div>
          <div className="amount-bars" aria-live="polite">
            {amounts.map((value, i) => (
              <div key={i}>
                <footer>
                  {i ? "Loss" : "Win"}
                  <b>{value == null ? "—" : usd.format(value)}</b>
                </footer>
                <ComparisonBar
                  fraction={Math.abs(value ?? 0) / peak}
                  color={
                    i
                      ? "linear-gradient(90deg,#ba4353,var(--arc-loss))"
                      : "linear-gradient(90deg,#1558c9,var(--arc-win))"
                  }
                />
              </div>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
