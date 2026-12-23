import { Skeleton } from "@/components/ui/skeleton";
export default function DashboardLoading() {
  return (
    <div className="dark -m-6 min-h-screen bg-background p-6" aria-label="Loading dashboard" aria-busy="true">
      <div className="mx-auto max-w-[1540px] space-y-5">
        <Skeleton className="h-12 w-48" />
        <Skeleton className="h-10 w-full" />
        <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
        <Skeleton className="h-7 w-40" />
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-96 rounded-2xl" />
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton className="h-28 rounded-2xl" key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
