import { LoadingSkeleton } from "@/components/common/loading-skeleton";

export default function TicketsLoading() {
  return <LoadingSkeleton variant="table" count={8} />;
}
