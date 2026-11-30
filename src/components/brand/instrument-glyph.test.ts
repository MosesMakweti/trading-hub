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
