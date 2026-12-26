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
