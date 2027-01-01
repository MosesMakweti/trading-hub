import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const materials = {
  primary: "glass",
  elevated: "glass glass-elevated",
  navigation: "glass glass-navigation",
  secondary: "glass glass-secondary",
  solid: "glass glass-solid",
  floating: "glass-strong",
  interactive: "glass glass-interactive",
} as const;

export function GlassSurface({
  depth = "resting",
  variant = depth === "raised" ? "floating" : "primary",
  className,
  ...props
}: ComponentProps<"div"> & { depth?: "resting" | "raised"; variant?: keyof typeof materials }) {
  return <div className={cn(materials[variant], className)} {...props} />;
}

// A labelled group retains natural Tab order for mixed search, filter and action controls.
export function GlassToolbar({ className, ...props }: ComponentProps<"div"> & { "aria-label": string }) {
  return <div role="group" className={cn("glass-toolbar", className)} {...props} />;
}

/** A single native action. For panels with multiple controls use GlassSurface. */
export function InteractiveCard({ className, type = "button", ...props }: ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={cn(
        "glass glass-interactive panel text-left transition-shadow enabled:hover:shadow-floating focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}
