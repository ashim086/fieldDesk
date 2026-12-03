"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Archive, Users, Calendar } from "lucide-react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { ErrorState } from "@/components/common/error-state";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PermissionGate } from "@/components/permissions/permission-gate";
import { fetchOrganizationBySlug } from "../api/organizations";
import { fetchAllStaff } from "@/features/staff/api/staff";
import { ROLE_LABELS } from "@/types/permission";
import { OrganizationStats } from "./organization-stats";
import { useOrganization } from "@/hooks/use-organization";
import { useArchiveOrganization } from "../hooks/use-organizations";
import { OrganizationFormDialog } from "./organization-form-dialog";

interface OrganizationDetailProps {
  slug: string;
}

export function OrganizationDetail({ slug }: OrganizationDetailProps) {
  const router = useRouter();
  const [archiveOpen, setArchiveOpen] = useState(false);
  const archiveOrganization = useArchiveOrganization();
  const { scope } = useOrganization();
  const { data: org, isLoading, error, refetch } = useQuery({
    queryKey: ["organization", slug, scope.organizationId, scope.role],
    queryFn: () => fetchOrganizationBySlug(slug, scope),
  });

  const { data: members = [] } = useQuery({
    queryKey: ["organization-members", org?.id],
    queryFn: () => fetchAllStaff(org!.id),
    enabled: Boolean(org?.id),
  });

  if (isLoading) {
    return <LoadingSkeleton variant="detail" />;
  }

  if (error) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  if (!org) {
    return <ErrorState message="Organization not found" />;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle>{org.name}</CardTitle>
              <CardDescription>{org.description}</CardDescription>
            </div>
            <PermissionGate permission="organizations:manage">
              <div className="flex gap-2">
                <OrganizationFormDialog mode="edit" organization={org} />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setArchiveOpen(true)}
                >
                  <Archive className="mr-2 h-4 w-4" />
                  Archive
                </Button>
              </div>
            </PermissionGate>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{org.memberCount} members</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>Created {format(parseISO(org.createdAt), "MMM d, yyyy")}</span>
          </div>
        </CardContent>
      </Card>

      <div>
        <h3 className="mb-3 text-lg font-semibold">
          Members ({members.length})
        </h3>
        <div className="space-y-2">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between rounded-lg border p-3"
            >
              <div>
                <p className="font-medium">{member.name}</p>
                <p className="text-sm text-muted-foreground">{member.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{ROLE_LABELS[member.role]}</Badge>
                {member.isActive ? (
                  <Badge variant="default">Active</Badge>
                ) : (
                  <Badge variant="outline">Inactive</Badge>
                )}
              </div>
            </div>
          ))}
          {members.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No members in this organization.
            </p>
          )}
        </div>
      </div>

      {org && <OrganizationStats organizationId={org.id} />}

      <ConfirmDialog
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        title="Archive Organization"
        description={`Archive "${org.name}"? Its users and tickets will be preserved but hidden from active organization views.`}
        confirmText="Archive"
        onConfirm={() => {
          archiveOrganization.mutate(org.id, {
            onSuccess: () => {
              toast.success("Organization archived");
              setArchiveOpen(false);
              router.push("/organizations");
            },
            onError: () => toast.error("Failed to archive organization"),
          });
        }}
        isLoading={archiveOrganization.isPending}
      />
    </div>
  );
}
