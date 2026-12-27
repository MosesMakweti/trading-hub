import { Bitcoin, Droplet, Gem, ChartNoAxesCombined } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * InstrumentGlyph — a compact visual identity for a traded symbol, so trade
 * lists and headers read by instrument at a glance. The class is inferred
 * from the symbol text only (no data lookup): metals, crypto, indices,
 * energy, FX pairs (split base/quote), otherwise a neutral monogram.
 */
type InstrumentClass = "gold" | "silver" | "crypto" | "index" | "energy" | "fx" | "other";

const flags: Record<string, string> = {
  EUR: "eu",
  USD: "us",
  GBP: "gb",
  JPY: "jp",
  CAD: "ca",
  AUD: "au",
  NZD: "nz",
  CHF: "ch",
  SEK: "se",
  NOK: "no",
  ZAR: "za",
  MXN: "mx",
  SGD: "sg",
  HKD: "hk",
  TRY: "tr",
  PLN: "pl",
  CNH: "cn",
  CNY: "cn",
  INR: "in",
  BRL: "br",
  DKK: "dk",
  KRW: "kr",
  AED: "ae",
  THB: "th",
  ILS: "il",
  HUF: "hu",
  CZK: "cz",
  ZMW: "zm",
};
function normalize(symbol: string) {
  return symbol
    .trim()
    .toUpperCase()
    .split(":")
    .pop()!
    .replace(/[._-](?:PRO|RAW|ECN|CASH|MICRO|M|A|I|R|C)$/, "")
    .replace(/[\s/_-]/g, "")
    .replace(/(?:1!|2!)$/, "");
}
const futures = /^(M?GC|SIL|SI|M?NQ|M?ES|M?YM|M?2K|RTY|M?CL|NG)[FGHJKMNQUVXZ]\d{1,4}$/;
function root(symbol: string) {
  return normalize(symbol).replace(futures, "$1");
}
export function instrumentClass(symbol: string): InstrumentClass {
  const s = root(symbol);
  if (/^(GOLD|XAU[A-Z]{0,3}|M?GC)$/.test(s)) return "gold";
  if (/^(SILVER|XAG[A-Z]{0,3}|SI|SIL)$/.test(s)) return "silver";
  if (/^(BTC|ETH|SOL|XRP|ADA|DOGE|LTC|BNB|AVAX|DOT|XBT)(USD[TC]?|EUR|BTC|GBP)?$/.test(s)) return "crypto";
  if (/^(USOIL|UKOIL|WTI|BRENT|XTI|XBR|M?CL|NG|NATGAS)(USD)?$/.test(s)) return "energy";
  if (
    /^(US30|US100|US500|USTEC|NAS100|NASDAQ100|NDX|SPX500|SPX|SP500|DJ30|DJI|DOW|DAX40|DAX|GER40|UK100|FTSE100|JP225|NIKKEI|HK50|EU50|M?ES|M?NQ|M?YM|RTY|M2K|DXY)(USD|CASH)?$/.test(
      s,
    )
  )
    return "index";
  if (/^[A-Z]{6}M?$/.test(s) && flags[s.slice(0, 3)] && flags[s.slice(3, 6)]) return "fx";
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

export function InstrumentGlyph({
  symbol,
  size = "md",
  className,
}: {
  symbol: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}) {
  const cls = instrumentClass(symbol),
    s = root(symbol);
  const n = { xs: 20, sm: 26, md: 34, lg: 44 }[size];
  const flag = (code: string, second = false) => (
    <span
      style={{
        display: "block",
        position: "absolute",
        width: "68%",
        height: "100%",
        left: second ? "32%" : 0,
        borderRadius: "50%",
        background: "center/cover url(/instruments/" + flags[code] + ".svg)",
        boxShadow: "0 0 0 1px var(--background), inset 0 0 0 1px #8884",
      }}
    />
  );
  const pair = cls === "fx";
  return (
    <span
      title={symbol}
      aria-hidden="true"
      data-instrument={cls}
      style={{
        width: pair ? n * 1.32 : n,
        height: pair ? n * 0.9 : n,
        fontSize: n * 0.4,
        verticalAlign: "middle",
      }}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full font-sans font-bold tracking-tight leading-none",
        !pair && [STYLE[cls], "shadow-sm ring-1 ring-inset ring-white/15"],
        className,
      )}
    >
      {pair ? (
        <>
          {flag(s.slice(0, 3))}
          {flag(s.slice(3, 6), true)}
        </>
      ) : cls === "gold" || cls === "silver" ? (
        <svg width="76%" viewBox="0 0 24 24" fill="currentColor">
          <path d="M9 5h6l2 6H7zm-5 8h6l2 6H2zm10 0h6l2 6H12z" />
        </svg>
      ) : cls === "energy" ? (
        <Droplet size={n * 0.62} fill="currentColor" />
      ) : cls === "crypto" && /^(BTC|XBT)/.test(s) ? (
        <Bitcoin size={n * 0.72} />
      ) : cls === "crypto" && s.startsWith("ETH") ? (
        <Gem size={n * 0.62} />
      ) : cls === "index" ? (
        <ChartNoAxesCombined size={n * 0.68} />
      ) : (
        s.replace(/[^A-Z0-9]/g, "").slice(0, 2) || "?"
      )}
    </span>
  );
}

export function InstrumentLabel({ symbol }: { symbol: string | null | undefined }) {
  if (!symbol?.trim()) return symbol ?? null;
  return (
    <span className="inline-flex min-w-0 max-w-full items-center gap-1.5 align-middle">
      <InstrumentGlyph size="xs" symbol={symbol} />
      <span className="min-w-0 truncate">{symbol}</span>
    </span>
  );
}

export function InstrumentList({ symbols }: { symbols: readonly string[] }) {
  return <span className="inline-flex max-w-full flex-wrap items-center gap-2 align-middle">
    {symbols.map((symbol,i) => <InstrumentLabel key={symbol + i} symbol={symbol} />)}
  </span>;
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
    <div
      className={cn("relative h-8 w-full", className)}
      role="img"
      aria-label={`Result ${r.toFixed(2)}R on a scale from −1R to ${max}R`}
    >
      <div className="absolute inset-x-0 top-3 h-2 overflow-hidden rounded-full bg-muted">
        <div className="absolute inset-y-0 bg-danger/35" style={{ left: 0, width: pos(0) }} />
        <div className="absolute inset-y-0 bg-success/20" style={{ left: pos(0), right: 0 }} />
        <div
          className={cn("absolute inset-y-0", r >= 0 ? "bg-success/70" : "bg-danger/70")}
          style={
            r >= 0
              ? { left: pos(0), width: `calc(${pos(r)} - ${pos(0)})` }
              : { left: pos(r), width: `calc(${pos(0)} - ${pos(r)})` }
          }
        />
      </div>
      <div className="absolute top-2 h-4 w-px bg-foreground/50" style={{ left: pos(0) }} />
      <div
        className={cn(
          "absolute top-1.5 size-5 -translate-x-1/2 rounded-full border-2 border-card shadow",
          r > 0 ? "bg-highlight" : r < 0 ? "bg-danger" : "bg-muted-foreground",
        )}
        style={{ left: pos(r) }}
      />
      <div className="absolute -bottom-1.5 left-0 font-mono text-[10px] text-muted-foreground">−1R stop</div>
      <div
        className="absolute -bottom-1.5 -translate-x-1/2 font-mono text-[10px] text-muted-foreground"
        style={{ left: pos(0) }}
      >
        entry
      </div>
      <div className="absolute right-0 -bottom-1.5 font-mono text-[10px] text-muted-foreground">{max}R</div>
    </div>
  );
}
