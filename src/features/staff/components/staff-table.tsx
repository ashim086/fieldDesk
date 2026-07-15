"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";

import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { ErrorState } from "@/components/common/error-state";
import { EmptyState } from "@/components/common/empty-state";
import { RestrictedState } from "@/components/common/restricted-state";
import { PermissionGate } from "@/components/permissions/permission-gate";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { StaffEditDialog } from "./staff-edit-dialog";
import { useStaff, useDeleteStaff } from "../hooks/use-staff";
import { usePermission } from "@/hooks/use-permission";
import { ROLE_LABELS } from "@/types/permission";
import type { User } from "@/types/user";

export function StaffTable() {
  const {
    data,
    isLoading,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useStaff();
  const { hasPermission } = usePermission();
  const deleteStaff = useDeleteStaff();

  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const staff = data?.pages.flatMap((p) => p.data) ?? [];

  const columns: ColumnDef<User>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: "Name",
      },
      {
        accessorKey: "email",
        header: "Email",
      },
      {
        accessorKey: "role",
        header: "Role",
        cell: ({ row }) => ROLE_LABELS[row.original.role],
      },
      {
        accessorKey: "isActive",
        header: "Status",
        cell: ({ row }) =>
          row.original.isActive ? (
            <Badge variant="default">Active</Badge>
          ) : (
            <Badge variant="outline">Inactive</Badge>
          ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <PermissionGate permission="staff:manage">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setEditTarget(row.original)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
            </PermissionGate>
            <PermissionGate permission="staff:manage">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setDeleteTarget(row.original)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </PermissionGate>
          </div>
        ),
      },
    ],
    []
  );

  if (!hasPermission("staff:view")) {
    return <RestrictedState />;
  }

  if (isLoading) {
    return <LoadingSkeleton variant="table" count={5} />;
  }

  if (error) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  if (!staff || staff.length === 0) {
    return (
      <EmptyState
        message="No staff found"
        description="There are no staff members to display at this time."
      />
    );
  }

  return (
    <>
      {editTarget && (
        <StaffEditDialog
          user={editTarget}
          open={!!editTarget}
          onOpenChange={(open) => {
            if (!open) setEditTarget(null);
          }}
        />
      )}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete Staff Member"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}"? This action cannot be undone.`
            : ""
        }
        confirmText="Delete"
        onConfirm={() => {
          if (deleteTarget) {
            deleteStaff.mutate(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
      <DataTable
      columns={columns}
      data={staff}
      searchable
      searchColumn="name"
      searchPlaceholder="Search staff..."
      onLoadMore={fetchNextPage}
      hasMore={hasNextPage}
      isLoadingMore={isFetchingNextPage}
    />
    </>
  );
}
