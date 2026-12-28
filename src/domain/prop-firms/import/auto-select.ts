import type { AdapterDetectResult } from "./types";
const AUTO_SELECT_THRESHOLD = 0.6;
export function shouldAutoSelect(results: AdapterDetectResult[]): boolean {
  const top = results[0];
  return Boolean(
    top &&
    top.confidence >= AUTO_SELECT_THRESHOLD &&
    top.platform !== "GENERIC_CSV",
  );
}
