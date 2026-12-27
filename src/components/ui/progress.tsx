import { cn } from "@/lib/utils";
export function Progress({
  label,
  value,
  max,
  className,
}: {
  label: string;
  value: number;
  max: number;
  className?: string;
}) {
  if (!(max > 0) || !Number.isFinite(value) || !Number.isFinite(max)) return null;
  return (
    <progress
      aria-label={label}
      value={Math.min(max, Math.max(0, value))}
      max={max}
      className={cn("block h-1.5 w-full overflow-hidden rounded-full accent-(--glass-highlight)", className)}
    />
  );
}
