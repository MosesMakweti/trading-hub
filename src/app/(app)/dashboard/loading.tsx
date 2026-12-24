import { Skeleton } from "@/components/ui/skeleton";
import "@/components/dashboard/dashboard.css";
export default function DashboardLoading() {
  return (
    <div className="dash-root" aria-label="Loading dashboard" aria-busy="true">
      <div className="dash-frame">
        <Skeleton className="h-14 w-52 max-w-full" />
        <div className="dash-lead">
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-24 w-full" />
        <div className="dash-analysis">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
