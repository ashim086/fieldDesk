import { LoadingSkeleton } from "@/components/common/loading-skeleton";

export default function PermissionsLoading() {
  return <LoadingSkeleton variant="table" count={8} />;
}
