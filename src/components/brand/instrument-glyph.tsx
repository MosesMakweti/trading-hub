import { cn } from "@/lib/utils";

/**
 * InstrumentGlyph — a compact visual identity for a traded symbol, so trade
 * lists and headers read by instrument at a glance. The class is inferred
 * from the symbol text only (no data lookup): metals, crypto, indices,
 * energy, FX pairs (split base/quote), otherwise a neutral monogram.
 */
type InstrumentClass = "gold" | "silver" | "crypto" | "index" | "energy" | "fx" | "other";

const INDEX = /^(US30|US100|US500|NAS|NDX|SPX|SP500|DJ|DOW|DAX|GER|UK100|FTSE|JP225|NIKKEI|HK50|EU50|ES|NQ|YM|RTY|MES|MNQ)/;
const CRYPTO = /^(BTC|ETH|SOL|XRP|ADA|DOGE|LTC|BNB)/;
const ENERGY = /^(USOIL|UKOIL|WTI|BRENT|XTI|XBR|CL|NG|NATGAS)/;
const CCY = /^(USD|EUR|GBP|JPY|AUD|NZD|CAD|CHF|SEK|NOK|ZAR|MXN|SGD|HKD|TRY|PLN|CNH)$/;

export function instrumentClass(symbol: string): InstrumentClass {
  const s = symbol.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (s.startsWith("XAU") || s.startsWith("GOLD") || s === "GC" || s.startsWith("MGC")) return "gold";
  if (s.startsWith("XAG") || s.startsWith("SILVER")) return "silver";
  if (CRYPTO.test(s)) return "crypto";
  if (ENERGY.test(s)) return "energy";
  if (INDEX.test(s)) return "index";
  if (s.length >= 6 && CCY.test(s.slice(0, 3)) && CCY.test(s.slice(3, 6))) return "fx";
  return "other";
}

const STYLE: Record<InstrumentClass, string> = {
  gold: "bg-[linear-gradient(135deg,#f3d58a,#b88a2c)] text-[#3b2a06]",
  silver: "bg-[linear-gradient(135deg,#eef2f6,#9aa6b2)] text-[#1f2933]",
  crypto: "bg-[linear-gradient(135deg,#2a1f5c,#0b0e14)] text-brand-lime",
  index: "bg-[linear-gradient(135deg,#1558c9,#0e3f94)] text-white",
  energy: "bg-[linear-gradient(135deg,#183b56,#030407)] text-[#ffd38a]",
  fx: "bg-[linear-gradient(135deg,#d9eefc,#b9ddf7)] text-[#183b56] dark:bg-[linear-gradient(135deg,#183b56,#0b0e14)] dark:text-[#d9eefc]",
  other: "bg-muted text-foreground",
};

export function InstrumentGlyph({ symbol, size = "md", className }: { symbol: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const cls = instrumentClass(symbol);
  const s = symbol.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const dims = size === "lg" ? "size-12 rounded-xl text-[11px]" : size === "sm" ? "size-7 rounded-md text-[8px]" : "size-9 rounded-lg text-[9px]";
  return (
    <span
      aria-hidden
      title={symbol}
      className={cn("relative inline-flex shrink-0 flex-col items-center justify-center overflow-hidden font-mono leading-none font-bold tracking-tight ring-1 ring-black/5 dark:ring-white/10", dims, STYLE[cls], className)}
    >
      {cls === "fx" ? (
        <>
          <span>{s.slice(0, 3)}</span>
          <span className="mt-[2px] opacity-60">{s.slice(3, 6)}</span>
        </>
      ) : (
        <span>{cls === "gold" ? "Au" : cls === "silver" ? "Ag" : s.slice(0, size === "sm" ? 3 : 4)}</span>
      )}
    </span>
  );
}

/**
 * RMeter — where a trade landed in R, on a scale from the full 1R stop to its
 * result (or a 3R window). Marker lime for wins, red for losses; the stop and
 * entry ticks make the risk legible. Purely from the trade's realised R.
 */
export function RMeter({ r, className }: { r: number | null; className?: string }) {
  if (r == null) return null;
  const max = Math.max(3, Math.ceil(r));
  const min = -1;
  const pos = (v: number) => `${((Math.max(min, Math.min(max, v)) - min) / (max - min)) * 100}%`;
  return (
    <div className={cn("relative h-8 w-full", className)} role="img" aria-label={`Result ${r.toFixed(2)}R on a scale from −1R to ${max}R`}>
      <div className="absolute inset-x-0 top-3 h-2 overflow-hidden rounded-full bg-muted">
        <div className="absolute inset-y-0 bg-danger/35" style={{ left: 0, width: pos(0) }} />
        <div className="absolute inset-y-0 bg-success/20" style={{ left: pos(0), right: 0 }} />
        <div className={cn("absolute inset-y-0", r >= 0 ? "bg-success/70" : "bg-danger/70")} style={r >= 0 ? { left: pos(0), width: `calc(${pos(r)} - ${pos(0)})` } : { left: pos(r), width: `calc(${pos(0)} - ${pos(r)})` }} />
      </div>
      <div className="absolute top-2 h-4 w-px bg-foreground/50" style={{ left: pos(0) }} />
      <div className={cn("absolute top-1.5 size-5 -translate-x-1/2 rounded-full border-2 border-card shadow", r > 0 ? "bg-highlight" : r < 0 ? "bg-danger" : "bg-muted-foreground")} style={{ left: pos(r) }} />
      <div className="absolute -bottom-1.5 left-0 font-mono text-[10px] text-muted-foreground">−1R stop</div>
      <div className="absolute -bottom-1.5 -translate-x-1/2 font-mono text-[10px] text-muted-foreground" style={{ left: pos(0) }}>entry</div>
      <div className="absolute right-0 -bottom-1.5 font-mono text-[10px] text-muted-foreground">{max}R</div>
    </div>
  );
}
