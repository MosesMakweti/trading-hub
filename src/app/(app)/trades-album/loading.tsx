import { Skeleton } from "@/components/ui/skeleton";
export default function TradesAlbumLoading() {
  return (
    <div role="status" className="space-y-5">
      <p>Loading your trade archive…</p>
      <Skeleton className="h-14 w-full" />
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="aspect-video" />
        ))}
      </div>
    </div>
  );
}
