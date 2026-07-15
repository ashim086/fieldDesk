import { Skeleton } from "@/components/ui/skeleton";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="mb-2 h-8 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <LoadingSkeleton variant="card" count={5} className="sm:grid-cols-2 lg:grid-cols-5" />
      <div className="grid gap-6 lg:grid-cols-2">
        <LoadingSkeleton variant="chart" />
        <LoadingSkeleton variant="chart" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <LoadingSkeleton variant="card" count={3} className="sm:grid-cols-1 lg:grid-cols-3" />
        <LoadingSkeleton variant="table" count={4} />
      </div>
    </div>
  );
}
