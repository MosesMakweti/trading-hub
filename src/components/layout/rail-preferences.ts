export const registry = {
  markets: { side: "left", title: "Market sessions" },
  accounts: { side: "left", title: "Active accounts" },
  framework: { side: "left", title: "Strategy framework" },
  notices: { side: "left", title: "Notifications" },
  context: { side: "left", title: "Workspace" },
  intelligence: { side: "right", title: "Market intelligence" },
  recent: { side: "right", title: "Recent live trades" },
  workspace: { side: "right", title: "Workspace" },
  limits: { side: "right", title: "Live day limits" },
  news: { side: "right", title: "News & macro" },
  plan: { side: "right", title: "Preparation" },
} as const;
export type CardId = keyof typeof registry;
export type Side = (typeof registry)[CardId]["side"];
export type Feed = "events" | "timeline";
export interface Layout {
  release?: Release;
  open: boolean;
  compact: boolean;
  order: CardId[];
  minimized: CardId[];
}
export interface Rails {
  left: Layout;
  right: Layout;
  feed: Feed;
}
export function defaults(side: Side): Layout {
  return {
    open: true,
    compact: false,
    minimized: [],
    order: (Object.keys(registry) as CardId[]).filter((id) => registry[id].side === side),
  };
}
function parse(raw: string | null) {
  try {
    return JSON.parse(raw ?? "null");
  } catch {
    return null;
  }
}
function restore(side: Side, raw: unknown): Layout {
  const base = defaults(side);
  if (!raw || typeof raw !== "object") return base;
  const saved = raw as Partial<Layout>;
  const valid = (items: unknown) =>
    Array.isArray(items) ? Array.from(new Set<CardId>(items.filter((id) => base.order.includes(id)))) : [];
  const order = valid(saved.order);
  return {
    ...(side === "right" && validRelease(saved.release) ? { release: saved.release } : {}),
    open: typeof saved.open === "boolean" ? saved.open : base.open,
    compact: saved.compact === true,
    order: [...order, ...base.order.filter((id) => !order.includes(id))],
    minimized: valid(saved.minimized).filter((id) => id !== "limits"),
  };
}
export function restoreRails(raw: string | null, legacy: string | null = null): Rails {
  const saved = parse(raw);
  const old = saved ? null : parse(legacy);
  return {
    left: restore("left", saved?.left ?? old),
    right: restore("right", saved?.right ?? old),
    feed: saved?.feed === "timeline" ? "timeline" : "events",
  };
}

export type Release = { at: number; impact: "High" | "Medium" | "Low" | "Unrated" };
function validRelease(value: unknown): value is Release {
  if (!value || typeof value !== "object") return false;
  const { at, impact } = value as Partial<Release>;
  return (
    typeof at === "number" &&
    Number.isFinite(new Date(at).getTime()) &&
    typeof impact === "string" &&
    ["High", "Medium", "Low", "Unrated"].includes(impact)
  );
}
export function remaining(at: number, now: number) {
  const mins = Math.ceil((at - now) / 60000);
  if (mins <= 0) return "Time reached";
  return mins < 60 ? mins + "m" : Math.floor(mins / 60) + "h " + (mins % 60) + "m";
}
export function limitReached(d: { archived: boolean; trades: number | null; activity: number }) {
  return !d.archived && d.trades !== null && d.activity >= d.trades;
}
