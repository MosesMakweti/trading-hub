import { expect, it } from "vitest";
import { colourTokens, defaultColour, hexColour, palette } from "./workspace-colour";

function luminance(hex: string) {
  return [1,3,5].reduce((sum, i, index) => {
    const channel = parseInt(hex.slice(i,i+2),16) / 255;
    const linear = channel <= .04045 ? channel / 12.92 : ((channel+.055)/1.055)**2.4;
    return sum + linear * [.2126,.7152,.0722][index];
  }, 0);
}

it.each([...Object.values(palette), "#000000", "#FFFFFF", "#13003F", "#aceEFF"])(
  "keeps %s for tint while maintaining accessible accent and ink", hex => {
    const { base, accent } = colourTokens(hex);
    expect(base).toBe(hex.toUpperCase());
    for (const surface of ["#141319","#343139"]) {
      expect((luminance(accent)+.05)/(luminance(surface)+.05)).toBeGreaterThanOrEqual(4.5);
    }
  },
);
it.each([null, 42, "", "red", "#abc", "#ffffffff", "#aaaabb;}"])("rejects unsafe or incomplete input %s", input => {
  expect(hexColour(input)).toBeNull();
  expect(colourTokens(String(input)).base).toBe(defaultColour);
});
