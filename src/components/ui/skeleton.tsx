import { cn } from "@/lib/utils"

/** Loading placeholder: a muted block with a slow cobalt sheen sweeping across
 *  (`.skeleton-sheen`, globals.css) — static for reduced motion. */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("skeleton-sheen rounded-md bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }
