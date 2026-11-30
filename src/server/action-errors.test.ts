import { afterEach, describe, expect, it, vi } from "vitest";
import { Prisma } from "@prisma/client";

import { safeActionMessage } from "@/server/action-errors";

describe("safeActionMessage", () => {
  afterEach(() => vi.restoreAllMocks());

  it("passes service-authored messages through", () => {
    expect(safeActionMessage(new Error("Trade not found."), "Failed.")).toBe("Trade not found.");
  });

  it("hides database errors, scope violations and non-Error throws behind the fallback, and logs them", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const prismaError = new Prisma.PrismaClientKnownRequestError('Unique constraint failed on the fields: (`"userId","date"`)', {
      code: "P2002",
      clientVersion: "test",
    });
    const scope = Object.assign(new Error("scope LIVE saw BACKTEST row"), { name: "WorkspaceScopeViolationError" });
    const driver = Object.assign(new Error('relation "Trade" does not exist'), { code: "42P01", severity: "ERROR" });

    expect(safeActionMessage(prismaError, "Could not save.")).toBe("Could not save.");
    expect(safeActionMessage(scope, "Could not save.")).toBe("Could not save.");
    expect(safeActionMessage(driver, "Could not save.")).toBe("Could not save.");
    expect(safeActionMessage("boom", "Could not save.")).toBe("Could not save.");
    expect(log).toHaveBeenCalledTimes(4);
  });

  it("falls back for an Error with an empty message", () => {
    expect(safeActionMessage(new Error(""), "Could not save.")).toBe("Could not save.");
  });
});
