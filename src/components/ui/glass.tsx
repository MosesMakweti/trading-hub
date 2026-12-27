import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function GlassSurface({
  depth = "resting",
  className,
  ...props
}: ComponentProps<"div"> & { depth?: "resting" | "raised" }) {
  return <div className={cn(depth === "raised" ? "glass-strong" : "glass", className)} {...props} />;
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
        "glass panel text-left transition-shadow enabled:hover:shadow-floating focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}
