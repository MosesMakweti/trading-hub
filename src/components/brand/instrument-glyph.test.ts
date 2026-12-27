import { describe, expect, it } from "vitest";

import { instrumentClass } from "./instrument-glyph";

describe("instrumentClass", () => {
  it("classifies common symbols from their text", () => {
    expect(instrumentClass("XAUUSD")).toBe("gold");
    expect(instrumentClass("xagusd")).toBe("silver");
    expect(instrumentClass("EURUSD")).toBe("fx");
    expect(instrumentClass("GBP/JPY")).toBe("fx");
    expect(instrumentClass("US30")).toBe("index");
    expect(instrumentClass("NAS100")).toBe("index");
    expect(instrumentClass("BTCUSD")).toBe("crypto");
    expect(instrumentClass("USOIL")).toBe("energy");
    expect(instrumentClass("AAPL")).toBe("other");
  });
});

it("recognises broker and contract notation without guessing from stock prefixes", () => {
  expect(instrumentClass("OANDA:EUR/USD.pro")).toBe("fx");
  expect(instrumentClass("GBPJPYm")).toBe("fx");
  expect(instrumentClass("MGCZ26")).toBe("gold");
  expect(instrumentClass("MNQ1!")).toBe("index");
  expect(instrumentClass("CLF27")).toBe("energy");
  expect(instrumentClass("ETH-USDT")).toBe("crypto");
  expect(instrumentClass("CLOUD")).toBe("other");
  expect(instrumentClass("SOLAR")).toBe("other");
});
