import { HeroSkeleton } from "@/components/brand/loaders";
import { Skeleton } from "@/components/ui/skeleton";

export default function TodayLoading() {
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <HeroSkeleton size="md" />
      <Skeleton className="h-28 rounded-2xl" />
      <div className="flex gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-28 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}
