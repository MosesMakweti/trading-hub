/**
 * Strategy timeframe analysis categories (Redesign Phase 3). A timeframe can
 * be the higher (HTF), middle (MTF) or lower (LTF) timeframe of the
 * top-down analysis, or a CUSTOM category with the trader's own label.
 * Null = uncategorised (every strategy created before this existed).
 */
export const TIMEFRAME_ROLES = ["HTF", "MTF", "LTF", "CUSTOM"] as const;
export type TimeframeRole = (typeof TIMEFRAME_ROLES)[number];

export const TIMEFRAME_ROLE_NAME: Record<TimeframeRole, string> = {
  HTF: "Higher timeframe",
  MTF: "Middle timeframe",
  LTF: "Lower timeframe",
  CUSTOM: "Custom",
};

export const TIMEFRAME_ROLE_SHORT: Record<TimeframeRole, string> = { HTF: "HTF", MTF: "MTF", LTF: "LTF", CUSTOM: "Custom" };

export function isTimeframeRole(value: unknown): value is TimeframeRole {
  return typeof value === "string" && (TIMEFRAME_ROLES as readonly string[]).includes(value);
}

/** The label shown for a timeframe's category, or null when uncategorised. */
export function timeframeRoleLabel(role: string | null | undefined, roleLabel: string | null | undefined): string | null {
  if (!isTimeframeRole(role)) return null;
  if (role === "CUSTOM") return roleLabel?.trim() || TIMEFRAME_ROLE_SHORT.CUSTOM;
  return TIMEFRAME_ROLE_SHORT[role];
}

/** Top-down analysis order: HTF → MTF → LTF → custom → uncategorised (stable within a group). */
const ROLE_RANK: Record<TimeframeRole, number> = { HTF: 0, MTF: 1, LTF: 2, CUSTOM: 3 };
export function roleRank(role: string | null | undefined): number {
  return isTimeframeRole(role) ? ROLE_RANK[role] : 4;
}
