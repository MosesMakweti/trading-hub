import { HeroSkeleton } from "@/components/brand/loaders";
import { Skeleton } from "@/components/ui/skeleton";

export default function GoalsLoading() {
  return (
    <div className="mx-auto max-w-[1600px] space-y-4">
      <HeroSkeleton size="md" />
      <Skeleton className="h-72 rounded-2xl" />
      <Skeleton className="h-28 rounded-2xl" />
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}
