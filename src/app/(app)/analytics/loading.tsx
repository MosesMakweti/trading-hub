import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div role="status" className="reports">
      <p>Loading analytics…</p>
      <Skeleton className="h-16" />
      <Skeleton className="h-72" />
      <Skeleton className="h-12" />
      <Skeleton className="h-80" />
    </div>
  );
}
