import { Skeleton } from "@/components/ui/skeleton";
export default function StrategyLabLoading() {
  return (
    <div aria-label="Loading strategies" aria-busy="true" className="dark -m-6 min-h-screen bg-background p-6">
      <div className="flex justify-between mb-8">
        <Skeleton className="h-10 w-44" />
        <Skeleton className="h-10 w-28" />
      </div>
      <Skeleton className="h-10 w-full mb-5" />
      <div className="grid gap-5 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-80 rounded-2xl" />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-56 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
