import { describe, expect, it } from "vitest";

import { enumLabel } from "@/lib/enum-label";

describe("enumLabel", () => {
  it("turns stored enum values into sentence-case text", () => {
    expect(enumLabel("ACTIVE")).toBe("Active");
    expect(enumLabel("PHASE_1")).toBe("Phase 1");
    expect(enumLabel("MASTER_FUNDED")).toBe("Master funded");
    expect(enumLabel("")).toBe("");
  });
});
