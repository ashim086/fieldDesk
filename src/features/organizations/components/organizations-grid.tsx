"use client";

import { Building2 } from "lucide-react";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { ErrorState } from "@/components/common/error-state";
import { EmptyState } from "@/components/common/empty-state";
import { OrganizationCard } from "./organization-card";
import { useOrganizations } from "../hooks/use-organizations";

export function OrganizationsGrid() {
  const { data: organizations, isLoading, isError, error, refetch } = useOrganizations();

  if (isLoading) {
    return <LoadingSkeleton variant="card" count={3} />;
  }

  if (isError) {
    return (
      <ErrorState
        message="Failed to load organizations"
        description={error instanceof Error ? error.message : "An unexpected error occurred"}
        onRetry={() => refetch()}
      />
    );
  }

  if (!organizations || organizations.length === 0) {
    return (
      <EmptyState
        message="No organizations found"
        description="Organizations you create will appear here."
        icon={<Building2 className="h-12 w-12" />}
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {organizations.map((org) => (
        <OrganizationCard key={org.id} organization={org} />
      ))}
    </div>
  );
}
