import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CountUp } from "@/components/analytics/count-up";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

describe("shared design system", () => {
  it.each([
    [-1234.5, "-$1,234.50"],
    [0, "+$0.00"],
    [42, "+$42.00"],
  ] as const)("renders %s at its final value before hydration", (value, expected) => {
    const markup = renderToStaticMarkup(
      createElement(CountUp, { value, prefix: "$", signed: true, decimals: 2, grouping: true }),
    );
    expect(markup).toContain(`aria-hidden="true">${expected}</span>`);
    expect(markup).toContain(`class="sr-only">${expected}</span>`);
  });

  it("allows callers to override both labelled and icon control sizes", () => {
    expect(cn(buttonVariants(), "h-12")).not.toContain("h-[var(--spacing-control)]");
    expect(cn(buttonVariants({ size: "icon" }), "size-10")).not.toContain("size-[var(--spacing-control)]");
  });
});
