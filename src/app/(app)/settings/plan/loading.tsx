import { HeroSkeleton } from "@/components/brand/loaders";
import { Skeleton } from "@/components/ui/skeleton";

export default function TradingPlanLoading() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-16">
      <HeroSkeleton size="md" />

      <div className="space-y-2">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className="h-14 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
