/**
 * Native Replay chart palettes. Plain hex / rgba only — lightweight-charts'
 * colour parser rejects CSS Color 4 (`oklch`, `lab`) and `var(--x)`, which
 * Traditorium's tokens use. Values are hand-matched to the brand themes
 * (midnight/charcoal dark, white-on-pale-blue light): muted candles, faint
 * blue-grey grid, quiet crosshair with a cobalt label.
 */
export interface ReplayChartPalette {
  background: string;
  text: string;
  grid: string;
  border: string;
  crosshair: string;
  crosshairLabel: string;
  up: string;
  down: string;
  upWick: string;
  downWick: string;
  volumeUp: string;
  volumeDown: string;
}

export const REPLAY_CHART_DARK: ReplayChartPalette = {
  background: "#0b0e14",
  text: "#8fa3b5",
  grid: "rgba(220, 232, 245, 0.04)",
  border: "rgba(220, 232, 245, 0.09)",
  crosshair: "rgba(201, 212, 223, 0.35)",
  crosshairLabel: "#1558c9",
  up: "#4f9d86",
  down: "#c4655f",
  upWick: "#4f9d86",
  downWick: "#c4655f",
  volumeUp: "rgba(79, 157, 134, 0.35)",
  volumeDown: "rgba(196, 101, 95, 0.35)",
};

export const REPLAY_CHART_LIGHT: ReplayChartPalette = {
  background: "#ffffff",
  text: "#5d6f81",
  grid: "rgba(24, 59, 86, 0.06)",
  border: "rgba(24, 59, 86, 0.14)",
  crosshair: "rgba(24, 59, 86, 0.35)",
  crosshairLabel: "#1558c9",
  up: "#2f8067",
  down: "#b24c46",
  upWick: "#2f8067",
  downWick: "#b24c46",
  volumeUp: "rgba(47, 128, 103, 0.3)",
  volumeDown: "rgba(178, 76, 70, 0.3)",
};

export function replayChartPalette(theme: string | undefined): ReplayChartPalette {
  return theme === "light" ? REPLAY_CHART_LIGHT : REPLAY_CHART_DARK;
}
