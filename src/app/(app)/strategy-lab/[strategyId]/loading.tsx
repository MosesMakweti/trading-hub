import { Skeleton } from "@/components/ui/skeleton";
export default function StrategyWorkspaceLoading() {
  return (
    <div aria-label="Loading workspace" aria-busy="true" className="dark -m-6 min-h-screen bg-background p-6">
      <Skeleton className="mb-7 h-12 w-60" />
      <div className="grid gap-5 xl:grid-cols-[180px_1fr_210px]">
        <Skeleton className="h-12 xl:h-96" />
        <div className="space-y-4">
          <Skeleton className="h-48" />
          <Skeleton className="h-80" />
        </div>
        <Skeleton className="h-72" />
      </div>
    </div>
  );
}
