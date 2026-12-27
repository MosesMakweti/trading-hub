"use client";

import { movement } from "@/components/shared/motion-tokens";
import { useId, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type Props<T extends string> = {
  label: string;
  value: T;
  options: readonly { value: T; label: ReactNode; disabled?: boolean }[];
  onValueChange: (value: T) => void;
  disabled?: boolean;
  name?: string;
  className?: string;
};

// Native radios supply arrow navigation, form values and disabled semantics.
export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onValueChange,
  disabled,
  name,
  className,
}: Props<T>) {
  const id = useId();
  const reduce = useReducedMotion();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "glass-track inline-flex max-w-full flex-wrap gap-1 rounded-[var(--glass-radius-pill)] p-1",
        className,
      )}
    >
      {options.map((option) => (
        <motion.label
          key={option.value}
          whileTap={reduce || disabled || option.disabled ? undefined : { scale: 0.97 }}
          transition={movement.press}
          className="glass-option relative inline-flex min-h-[var(--spacing-control)] cursor-pointer items-center justify-center rounded-full border border-transparent px-3 text-sm font-medium text-muted-foreground"
        >
          <input
            type="radio"
            className="sr-only"
            name={name ?? id}
            checked={value === option.value}
            disabled={disabled || option.disabled}
            value={option.value}
            onChange={() => onValueChange(option.value)}
          />
          {option.label}
        </motion.label>
      ))}
    </div>
  );
}
