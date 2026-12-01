/**
 * Turns a stored enum value into interface text: "ACTIVE" → "Active",
 * "PHASE_1" → "Phase 1", "MASTER_FUNDED" → "Master funded". For values shown
 * directly in badges, so raw database casing never reaches the screen.
 */
export function enumLabel(value: string): string {
  const words = value.toLowerCase().split("_").filter(Boolean);
  if (words.length === 0) return value;
  return words.map((w, i) => (i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w)).join(" ");
}
