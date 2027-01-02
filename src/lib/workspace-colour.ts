export const palette = {
  Blue: "#409EFF", "Royal Blue": "#5264FF", "Sky Blue": "#7DD3FC",
  Purple: "#B579FF", Violet: "#9073FF", Pink: "#F779BC", Rose: "#FB718F",
  Red: "#F34444", Orange: "#FF8838", Amber: "#F0A45B", Yellow: "#F6D44A",
  Green: "#75D655", Emerald: "#26C696", Teal: "#2CC4BD", Cyan: "#36D8FA",
  Brown: "#AD7652", Neutral: "#D2CEC8",
} as const;

export const defaultColour = palette.Neutral;
export function hexColour(value: unknown) {
  return typeof value === "string" && /^#[\da-f]{6}$/i.test(value) ? value.toUpperCase() : null;
}

// Keep the exact swatch for light and reflections. Raise dark colours only
// for legible type and controls against charcoal (ink is always near black).
export function colourTokens(input: string) {
  const base = hexColour(input) ?? defaultColour;
  const rgb = [1, 3, 5].map(i => parseInt(base.slice(i, i + 2), 16));
  for (let step = 0; step <= 20; step++) {
    const channels = rgb.map(c => Math.round(c + (255 - c) * step / 20));
    const [r,g,b] = channels.map(n => n <= 10 ? n / 3294.6 : ((n / 255 + .055) / 1.055) ** 2.4);
    if (.2126*r + .7152*g + .0722*b >= .46) {
      return { base, accent: "#" + channels.map(n => n.toString(16).padStart(2, "0")).join("") };
    }
  }
  return { base, accent: "#ffffff" };
}
