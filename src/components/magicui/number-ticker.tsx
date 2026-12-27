"use client";

// Adapted from Magic UI Number Ticker (MIT, see LICENSE.md).
// https://magicui.design/r/number-ticker
import { useEffect, useRef } from "react";
import {
  animate,
  useInView,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { timing } from "@/components/shared/motion-tokens";

import { cn } from "@/lib/utils";

export interface CountUpConfig {
  /** The target numeric value to animate to. */
  value: number;
  decimals?: number;
  prefix?: string; // sits after the sign, e.g. "$" → "-$1,490"
  suffix?: string; // e.g. "%", "R", " / 8"
  signed?: boolean; // force a leading "+" on non-negative values
  grouping?: boolean; // thousands separators on the integer part
  durationMs?: number;
}

function addThousands(body: string): string {
  const [int, dec] = body.split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return dec ? `${grouped}.${dec}` : grouped;
}

function formatNumber(
  n: number,
  {
    decimals = 0,
    prefix = "",
    suffix = "",
    signed = false,
    grouping = false,
  }: CountUpConfig,
): string {
  const neg = n < 0;
  let body = Math.abs(n).toFixed(decimals);
  if (grouping) body = addThousands(body);
  const sign = neg ? "-" : signed ? "+" : "";
  return `${sign}${prefix}${body}${suffix}`;
}

/** Animate once on first exposure. Keep the exact formatted result in SSR and accessibility output. */
export function NumberTicker({
  className,
  ...config
}: CountUpConfig & { className?: string }) {
  const {
    value,
    durationMs = timing.ticker * 1000,
    decimals,
    prefix,
    suffix,
    signed,
    grouping,
  } = config;
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const current = useMotionValue(0);
  const final = formatNumber(value, config);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.textContent = final;
    if (
      !visible ||
      reduce ||
      !Number.isFinite(value) ||
      !value ||
      !(durationMs > 0)
    )
      return;

    const format = { value, decimals, prefix, suffix, signed, grouping };
    current.set(0);
    const unsubscribe = current.on("change", (n) => {
      node.textContent = formatNumber(n, format);
    });
    // A bounded tween avoids spring overshoot for financial values.
    const playback = animate(current, value, {
      duration: durationMs / 1000,
      ease: (t) => 1 - (1 - t) ** 3,
      onComplete: () => {
        node.textContent = final;
      },
    });
    return () => {
      playback.stop();
      unsubscribe();
    };
  }, [
    visible,
    reduce,
    current,
    final,
    value,
    durationMs,
    decimals,
    prefix,
    suffix,
    signed,
    grouping,
  ]);

  return (
    <span className={cn("tabular-nums", className)}>
      <span aria-hidden="true" ref={ref}>
        {final}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
