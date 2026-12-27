import { describe, expect, it } from "vitest";
import { limitReached, remaining, registry, restoreRails, defaults } from "./rail-preferences";
describe("information rails", () => {
  it("recovers from corrupt storage", () => {
    for (const raw of [null, "{", "null", "false"])
      expect(restoreRails(raw)).toEqual({ left: defaults("left"), right: defaults("right"), feed: "events" });
  });
  it("migrates the previous order and hidden state without losing the moved clock", () => {
    const { left, right } = restoreRails(
      null,
      JSON.stringify({
        open: false,
        order: ["news", "markets", "workspace", "limits", "plan"],
        minimized: ["news", "markets", "limits"],
      }),
    );
    expect(left.open || right.open).toBe(false);
    expect(left.minimized).toEqual(["markets"]);
    expect(right.minimized).toEqual(["news"]);
    expect(right.order.slice(0, 4)).toEqual(["news", "workspace", "limits", "plan"]);
  });
  it("filters invalid and duplicate IDs, keeps limits accessible and includes new cards", () => {
    const { left, right } = restoreRails(
      JSON.stringify({
        left: { order: ["notices", "notices", "recent", "old"] },
        right: { minimized: ["limits", "markets", "news"] },
      }),
    );
    expect(left.order[0]).toBe("notices");
    expect(right.minimized).toEqual(["news"]);
    expect([...left.order, ...right.order].sort()).toEqual(Object.keys(registry).sort());
  });
  it("round trips independent settings and feed selection", () => {
    const rails = restoreRails(null);
    rails.left.open = false;
    rails.right.compact = true;
    rails.left.order.reverse();
    rails.right.minimized = ["recent"];
    rails.feed = "timeline";
    expect(restoreRails(JSON.stringify(rails))).toEqual(rails);
  });
});
it("only restores valid release times and ratings on the right", () => {
  const release = { at: Date.now() + 60000, impact: "High" };
  expect(restoreRails(JSON.stringify({ right: { release }, left: { release } })).right.release).toEqual(release);
  expect(restoreRails(JSON.stringify({ left: { release } })).left.release).toBeUndefined();
  expect(
    restoreRails(JSON.stringify({ right: { release: { ...release, impact: "fake" } } })).right.release,
  ).toBeUndefined();
  expect(remaining(3600001, 0)).toBe("1h 1m");
  expect(remaining(10, 10)).toBe("Time reached");
});
it("only flags a configured live trade limit", () => {
  const d = { activity: 3, trades: 3, archived: false };
  expect(limitReached(d)).toBe(true);
  expect(limitReached({ ...d, trades: null })).toBe(false);
  expect(limitReached({ ...d, archived: true })).toBe(false);
});
