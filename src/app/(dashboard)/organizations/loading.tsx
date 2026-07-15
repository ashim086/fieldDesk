import { LoadingSkeleton } from "@/components/common/loading-skeleton";

export default function OrganizationsLoading() {
  return <LoadingSkeleton variant="card" count={3} />;
}
