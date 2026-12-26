import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section
      role="status"
      aria-label="Loading preferences"
      className="mx-auto max-w-6xl space-y-5"
    >
      <Skeleton className="h-10 w-52" />
      <div className="pref-grid">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
    </section>
  );
}
