import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Traditorium concept diagrams — precise, theme-aware SVG illustrations of
 * trading concepts (market structure, liquidity, imbalances, zones, entry
 * models, risk/reward). They are EDUCATIONAL ILLUSTRATIONS of a concept's
 * shape, never presented as the user's data. Colours come from tokens:
 *   up candles   → --primary (cobalt)   down candles → --muted-foreground
 *   key moment   → --highlight-ink (acid lime on dark, olive on light)
 *   zones        → primary / success / danger washes
 * All share a 320×180 viewBox so they tile cleanly in galleries.
 */

type C = { o: number; h: number; l: number; c: number };

const UP = "var(--primary)";
const DOWN = "var(--muted-foreground)";
const KEY = "var(--highlight-ink)";

function Candles({ data, x0 = 20, step = 18, w = 10, keyIndex }: { data: C[]; x0?: number; step?: number; w?: number; keyIndex?: number }) {
  return (
    <g>
      {data.map((d, i) => {
        const x = x0 + i * step;
        const up = d.c <= d.o; // svg y grows downward: lower y = higher price
        const col = i === keyIndex ? KEY : up ? UP : DOWN;
        const top = Math.min(d.o, d.c);
        return (
          <g key={i}>
            <line x1={x} x2={x} y1={d.h} y2={d.l} stroke={col} strokeWidth={1.4} />
            <rect x={x - w / 2} y={top} width={w} height={Math.max(1.5, Math.abs(d.o - d.c))} rx={1.5} fill={col} fillOpacity={up ? 1 : 0.75} />
          </g>
        );
      })}
    </g>
  );
}

function Label({ x, y, children, tone = "muted", anchor = "middle" }: { x: number; y: number; children: ReactNode; tone?: "muted" | "key" | "primary"; anchor?: "start" | "middle" | "end" }) {
  const fill = tone === "key" ? KEY : tone === "primary" ? UP : "var(--muted-foreground)";
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={9} fontWeight={600} letterSpacing={0.4} fill={fill} style={{ fontFamily: "var(--font-mono)" }}>
      {children}
    </text>
  );
}

function Frame({ children, title, className }: { children: ReactNode; title: string; className?: string }) {
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label={title} className={cn("h-auto w-full", className)}>
      <title>{title}</title>
      <g stroke="var(--viz-grid)" strokeWidth={1}>
        {[45, 90, 135].map((y) => (
          <line key={y} x1={0} x2={320} y1={y} y2={y} />
        ))}
      </g>
      {children}
    </svg>
  );
}

/** Bullish (or bearish) market structure: HH/HL (LH/LL) swing sequence. */
export function MarketStructureDiagram({ direction = "bullish", className }: { direction?: "bullish" | "bearish"; className?: string }) {
  const bull = direction === "bullish";
  const pts = bull
    ? [[20, 150], [70, 100], [100, 125], [160, 65], [190, 92], [255, 30], [300, 52]]
    : [[20, 30], [70, 80], [100, 55], [160, 115], [190, 88], [255, 150], [300, 128]];
  const labels = bull ? ["", "HH", "HL", "HH", "HL", "HH", ""] : ["", "LL", "LH", "LL", "LH", "LL", ""];
  const path = pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
  return (
    <Frame title={`${bull ? "Bullish" : "Bearish"} market structure`} className={className}>
      <path d={path} fill="none" stroke={UP} strokeWidth={2.4} strokeLinejoin="round" className="draw-line" style={{ ["--draw-len" as string]: 520 }} />
      {pts.map(([x, y], i) =>
        labels[i] ? (
          <g key={i}>
            <circle cx={x} cy={y} r={3.5} fill={i === 5 ? KEY : "var(--card)"} stroke={i === 5 ? KEY : UP} strokeWidth={1.6} />
            <Label x={x} y={bull ? (labels[i] === "HH" ? y - 9 : y + 16) : labels[i] === "LL" ? y + 16 : y - 9} tone={i === 5 ? "key" : "muted"}>
              {labels[i]}
            </Label>
          </g>
        ) : null,
      )}
      <line x1={100} x2={300} y1={bull ? 125 : 55} y2={bull ? 125 : 55} stroke={DOWN} strokeDasharray="4 4" strokeWidth={1} />
      <Label x={304} y={bull ? 122 : 52} anchor="end">{bull ? "protected low" : "protected high"}</Label>
    </Frame>
  );
}

/** Liquidity sweep: equal lows (resting stops) taken, then displacement up. */
export function LiquiditySweepDiagram({ className }: { className?: string }) {
  const data: C[] = [
    { o: 70, h: 62, l: 92, c: 88 }, { o: 88, h: 80, l: 118, c: 110 }, { o: 110, h: 96, l: 121, c: 100 },
    { o: 100, h: 90, l: 112, c: 106 }, { o: 106, h: 98, l: 121, c: 115 }, { o: 115, h: 104, l: 121, c: 108 },
    { o: 108, h: 100, l: 146, c: 116 }, { o: 116, h: 70, l: 120, c: 76 }, { o: 76, h: 50, l: 82, c: 56 },
    { o: 56, h: 40, l: 66, c: 46 },
  ];
  return (
    <Frame title="Liquidity sweep of equal lows" className={className}>
      <line x1={30} x2={170} y1={121} y2={121} stroke={DOWN} strokeDasharray="3 3" />
      {[56, 92, 128].map((x) => <circle key={x} cx={x} cy={128} r={2.2} fill={DOWN} opacity={0.6} />)}
      <Label x={60} y={140}>sell-side liquidity</Label>
      <Candles data={data} x0={38} step={26} w={12} keyIndex={6} />
      <path d="M194 150 q 6 -10 0 -24" fill="none" stroke={KEY} strokeWidth={1.6} />
      <Label x={196} y={168} tone="key">sweep</Label>
      <path d="M232 112 L 285 44" stroke={UP} strokeWidth={1.4} strokeDasharray="4 3" />
      <Label x={312} y={36} anchor="end" tone="primary">displacement</Label>
    </Frame>
  );
}

/** Fair value gap: three-candle imbalance, then price returns into it. */
export function FairValueGapDiagram({ className }: { className?: string }) {
  return (
    <Frame title="Fair value gap (three-candle imbalance)" className={className}>
      <rect x={60} y={74} width={250} height={30} fill="var(--primary)" opacity={0.14} />
      <line x1={60} x2={310} y1={74} y2={74} stroke={UP} strokeWidth={1} strokeDasharray="3 3" />
      <line x1={60} x2={310} y1={104} y2={104} stroke={UP} strokeWidth={1} strokeDasharray="3 3" />
      <Label x={306} y={92} anchor="end" tone="primary">FVG</Label>
      <Candles
        data={[
          { o: 140, h: 104, l: 150, c: 112 },
          { o: 112, h: 46, l: 116, c: 52 },
          { o: 52, h: 36, l: 74, c: 44 },
          { o: 44, h: 30, l: 56, c: 50 },
          { o: 50, h: 46, l: 80, c: 74 },
          { o: 74, h: 60, l: 90, c: 66 },
          { o: 66, h: 26, l: 70, c: 30 },
        ]}
        x0={44}
        step={34}
        w={16}
        keyIndex={5}
      />
      <Label x={44} y={168}>1</Label>
      <Label x={78} y={168}>2</Label>
      <Label x={112} y={168}>3</Label>
      <Label x={214} y={112} tone="key">return to gap</Label>
    </Frame>
  );
}

/** Supply & demand: a demand base that launches price, a supply that drops it. */
export function SupplyDemandDiagram({ className }: { className?: string }) {
  return (
    <Frame title="Supply and demand zones" className={className}>
      <rect x={30} y={128} width={290} height={22} fill="var(--success)" opacity={0.16} />
      <Label x={36} y={162} anchor="start">demand</Label>
      <rect x={150} y={22} width={170} height={20} fill="var(--danger)" opacity={0.14} />
      <Label x={316} y={16} anchor="end">supply</Label>
      <path d="M30 140 L 60 138 L 75 142 L 100 80 L 130 60 L 160 32 L 175 34 L 200 96 L 225 122 L 245 140 L 262 134 L 300 70" fill="none" stroke={UP} strokeWidth={2.2} strokeLinejoin="round" className="draw-line" style={{ ["--draw-len" as string]: 640 }} />
      <circle cx={245} cy={140} r={4.5} fill={KEY} />
      <Label x={245} y={124} tone="key">retest</Label>
    </Frame>
  );
}

/** Support & resistance: horizontal levels, touches, break and retest. */
export function SupportResistanceDiagram({ className }: { className?: string }) {
  return (
    <Frame title="Support and resistance: break and retest" className={className}>
      <line x1={10} x2={310} y1={70} y2={70} stroke={UP} strokeWidth={1.4} />
      <line x1={10} x2={310} y1={140} y2={140} stroke={DOWN} strokeWidth={1.4} />
      <Label x={14} y={64} anchor="start" tone="primary">resistance → support</Label>
      <Label x={14} y={156} anchor="start">support</Label>
      <path d="M10 120 L 40 72 L 70 138 L 105 72 L 135 136 L 170 70 L 200 40 L 225 70 L 260 30 L 300 18" fill="none" stroke="var(--foreground)" strokeOpacity={0.75} strokeWidth={2} strokeLinejoin="round" className="draw-line" style={{ ["--draw-len" as string]: 720 }} />
      {[[40, 72], [105, 72], [70, 138], [135, 136]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={3} fill="var(--card)" stroke={DOWN} strokeWidth={1.4} />)}
      <circle cx={225} cy={70} r={5} fill={KEY} />
      <Label x={228} y={88} tone="key">retest</Label>
    </Frame>
  );
}

/** Multi-timeframe framework: HTF bias → MTF zone → LTF entry, nested. */
export function MultiTimeframeDiagram({ className }: { className?: string }) {
  return (
    <Frame title="Multi-timeframe framework" className={className}>
      <rect x={8} y={14} width={304} height={156} rx={8} fill="none" stroke={DOWN} strokeOpacity={0.5} />
      <Label x={16} y={28} anchor="start">HTF · bias</Label>
      <path d="M20 150 L 70 110 L 95 125 L 150 70 L 175 88 L 230 40" fill="none" stroke={DOWN} strokeWidth={1.6} />
      <rect x={150} y={56} width={156} height={104} rx={7} fill="var(--card)" stroke={UP} strokeOpacity={0.7} />
      <Label x={158} y={70} anchor="start" tone="primary">MTF · zone</Label>
      <rect x={160} y={118} width={140} height={14} fill="var(--primary)" opacity={0.15} />
      <rect x={218} y={84} width={82} height={70} rx={6} fill="var(--card)" stroke={KEY} strokeWidth={1.4} />
      <Label x={224} y={97} anchor="start" tone="key">LTF · entry</Label>
      <path d="M226 140 L 240 132 L 250 146 L 262 120 L 274 126 L 294 104" fill="none" stroke={KEY} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M100 140 Q 140 150 152 120" fill="none" stroke={DOWN} strokeDasharray="3 3" />
    </Frame>
  );
}

/** A complete entry model: sweep → displacement → FVG entry → target. */
export function EntryModelDiagram({ className }: { className?: string }) {
  const steps: [number, number, string][] = [[70, 150, "1 sweep"], [130, 70, "2 displace"], [168, 104, "3 entry"], [290, 28, "4 target"]];
  return (
    <Frame title="Entry model: sweep, displacement, entry, target" className={className}>
      <line x1={10} x2={110} y1={138} y2={138} stroke={DOWN} strokeDasharray="3 3" />
      <rect x={120} y={92} width={90} height={22} fill="var(--primary)" opacity={0.14} />
      <line x1={150} x2={310} y1={28} y2={28} stroke="var(--success)" strokeDasharray="4 3" />
      <path d="M10 110 L 40 132 L 55 120 L 70 150 L 90 128 L 130 70 L 145 82 L 168 104 L 200 80 L 240 60 L 290 28" fill="none" stroke={UP} strokeWidth={2.2} strokeLinejoin="round" className="draw-line" style={{ ["--draw-len" as string]: 560 }} />
      {steps.map(([x, y, t], i) => (
        <g key={t}>
          <circle cx={x} cy={y} r={4.5} fill={i === 2 ? KEY : "var(--card)"} stroke={i === 2 ? KEY : UP} strokeWidth={1.6} />
          <Label x={x} y={i === 0 ? y + 16 : i === 2 ? y + 18 : y - 9} tone={i === 2 ? "key" : "muted"}>{t}</Label>
        </g>
      ))}
    </Frame>
  );
}

/**
 * Risk/reward: stop zone, entry, target zone sized by `rr`. With `rr` from
 * real data (e.g. a strategy's planned R) it is an exact visual, not decoration.
 */
export function RiskRewardDiagram({ rr = 2, className }: { rr?: number; className?: string }) {
  const r = Math.max(0.25, Math.min(rr, 6));
  const unit = 120 / (1 + r);
  const entry = 20 + r * unit;
  return (
    <Frame title={`Risk to reward 1 : ${r.toFixed(1)}`} className={className}>
      <rect x={60} y={20} width={200} height={entry - 20} rx={4} fill="var(--success)" opacity={0.16} />
      <rect x={60} y={entry} width={200} height={unit} rx={4} fill="var(--danger)" opacity={0.16} />
      <line x1={50} x2={270} y1={entry} y2={entry} stroke="var(--foreground)" strokeWidth={1.6} />
      <line x1={60} x2={260} y1={20} y2={20} stroke="var(--success)" strokeWidth={1.4} />
      <line x1={60} x2={260} y1={entry + unit} y2={entry + unit} stroke="var(--danger)" strokeWidth={1.4} />
      <Label x={276} y={entry + 3} anchor="start">entry</Label>
      <Label x={276} y={24} anchor="start">target</Label>
      <Label x={276} y={entry + unit + 3} anchor="start">stop</Label>
      <text x={160} y={(20 + entry) / 2 + 6} textAnchor="middle" fontSize={20} fontWeight={700} fill="var(--success)" style={{ fontVariantNumeric: "tabular-nums" }}>
        {r.toFixed(1)}R
      </text>
      <text x={160} y={entry + unit / 2 + 5} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--danger)">1R</text>
    </Frame>
  );
}

/** Session timing: Asian range forms, London sweeps one side, New York delivers. */
export function SessionTimingDiagram({ className }: { className?: string }) {
  const bands: [number, number, string, string][] = [
    [10, 110, "Asia", DOWN],
    [110, 210, "London", UP],
    [210, 310, "New York", "var(--success)"],
  ];
  return (
    <Frame title="Session timing: Asian range, London sweep, New York expansion" className={className}>
      {bands.map(([x1, x2, name, col]) => (
        <g key={name}>
          <rect x={x1} y={8} width={x2 - x1} height={164} fill={col} opacity={0.06} />
          <Label x={(x1 + x2) / 2} y={22} tone={name === "London" ? "primary" : "muted"}>{name}</Label>
        </g>
      ))}
      {/* Asian range high/low */}
      <line x1={10} x2={140} y1={92} y2={92} stroke={DOWN} strokeDasharray="3 3" />
      <line x1={10} x2={140} y1={122} y2={122} stroke={DOWN} strokeDasharray="3 3" />
      <Label x={16} y={88} anchor="start">range high</Label>
      <Label x={16} y={136} anchor="start">range low</Label>
      <path
        d="M10 108 L 30 98 L 50 116 L 70 100 L 90 118 L 110 106 L 128 134 L 140 146 L 160 112 L 185 96 L 215 84 L 240 70 L 265 56 L 290 40 L 310 34"
        fill="none"
        stroke={UP}
        strokeWidth={2}
        strokeLinejoin="round"
        className="draw-line"
        style={{ ["--draw-len" as string]: 420 }}
      />
      <circle cx={140} cy={146} r={4.5} fill={KEY} />
      <Label x={140} y={162} tone="key">London sweep</Label>
      <Label x={262} y={98} anchor="middle">NY expansion</Label>
    </Frame>
  );
}

/** Confluences: independent reasons that agree on one level, bullish vs bearish. */
export function ConfluenceDiagram({ className }: { className?: string }) {
  const reasons: [number, string, boolean][] = [
    [44, "HTF bias up", true],
    [62, "demand zone", true],
    [80, "FVG", true],
    [98, "equal lows swept", true],
    [116, "bearish news", false],
  ];
  return (
    <Frame title="Confluences: bullish and bearish evidence at one level" className={className}>
      <rect x={150} y={122} width={160} height={22} fill="var(--primary)" opacity={0.16} />
      <Label x={304} y={138} anchor="end" tone="primary">entry level</Label>
      <path d="M150 60 L 180 96 L 200 84 L 228 132 L 250 112 L 275 70 L 310 40" fill="none" stroke={UP} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={228} cy={132} r={4.5} fill={KEY} />
      {reasons.map(([y, text, bull]) => (
        <g key={text}>
          <circle cx={18} cy={y - 3} r={3.2} fill={bull ? "var(--success)" : "var(--danger)"} />
          <text x={28} y={y} fontSize={9.5} fill="var(--foreground)" style={{ fontFamily: "var(--font-sans)" }}>
            {text}
          </text>
          {bull && <path d={`M118 ${y - 3} Q 170 ${y - 3} 222 130`} fill="none" stroke="var(--success)" strokeOpacity={0.35} strokeDasharray="2 3" />}
        </g>
      ))}
      <Label x={18} y={26} anchor="start">4 for · 1 against</Label>
    </Frame>
  );
}

export const CONCEPTS = [
  { key: "structure-bull", title: "Bullish market structure", body: "Higher highs and higher lows define an uptrend; the last higher low is the level that must hold.", Diagram: () => <MarketStructureDiagram direction="bullish" /> },
  { key: "structure-bear", title: "Bearish market structure", body: "Lower lows and lower highs; a break of the last lower high is the first sign the trend is ending.", Diagram: () => <MarketStructureDiagram direction="bearish" /> },
  { key: "sweep", title: "Liquidity sweep", body: "Resting stops below equal lows are taken, then price displaces in the opposite direction.", Diagram: LiquiditySweepDiagram },
  { key: "fvg", title: "Fair value gap", body: "A three-candle imbalance left by displacement; price often returns to rebalance it.", Diagram: FairValueGapDiagram },
  { key: "zones", title: "Supply & demand", body: "Bases that launched strong moves; the first return to a fresh zone is the classic retest.", Diagram: SupplyDemandDiagram },
  { key: "levels", title: "Support & resistance", body: "Levels price repeatedly respects; a clean break and retest flips their role.", Diagram: SupportResistanceDiagram },
  { key: "mtf", title: "Multi-timeframe framework", body: "Bias from the higher timeframe, the zone from the middle, the entry trigger from the lowest.", Diagram: MultiTimeframeDiagram },
  { key: "entry", title: "Entry model", body: "A repeatable sequence: sweep, displacement, entry on the imbalance, target the opposing liquidity.", Diagram: EntryModelDiagram },
  { key: "sessions", title: "Session timing", body: "Asia builds the range, London often sweeps one side, New York carries the move — when you trade matters.", Diagram: SessionTimingDiagram },
  { key: "confluence", title: "Confluences", body: "Independent reasons that agree on one level. Count the evidence against as honestly as the evidence for.", Diagram: ConfluenceDiagram },
  { key: "rr", title: "Risk to reward", body: "Every setup is a stop distance and a target; the ratio decides how often you need to be right.", Diagram: () => <RiskRewardDiagram rr={2.5} /> },
] as const;
