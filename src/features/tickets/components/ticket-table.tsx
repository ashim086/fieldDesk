"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { ErrorState } from "@/components/common/error-state";
import { EmptyState } from "@/components/common/empty-state";
import { RestrictedState } from "@/components/common/restricted-state";
import { PermissionGate } from "@/components/permissions/permission-gate";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { TicketEditDialog } from "./ticket-edit-dialog";
import { InlineSelect } from "./inline-select";
import { TicketStatusBadge } from "./ticket-status-badge";
import { TicketPriorityBadge } from "./ticket-priority-badge";
import { useTickets, useDeleteTicket, useEditTicket } from "../hooks/use-tickets";
import { usePermission } from "@/hooks/use-permission";
import { getUsers } from "@/services/storage";
import { filterByOrg } from "@/lib/organization-filter";
import { useOrganization } from "@/hooks/use-organization";
import { TICKET_STATUSES, TICKET_PRIORITIES, TICKET_STATUS_LABELS, TICKET_PRIORITY_LABELS } from "@/features/tickets/constants";
import type { Ticket, TicketStatus, TicketPriority } from "@/features/tickets/types";

export function TicketsTable() {
  const {
    data,
    isLoading,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useTickets();
  const { hasPermission } = usePermission();
  const { scope } = useOrganization();
  const deleteTicket = useDeleteTicket();
  const editTicket = useEditTicket();

  const [deleteTarget, setDeleteTarget] = useState<Ticket | null>(null);
  const [editTarget, setEditTarget] = useState<Ticket | null>(null);

  const tickets = data?.pages.flatMap((p) => p.data) ?? [];

  const users = useMemo(
    () => filterByOrg(getUsers().filter((u) => u.organizationId !== null), scope),
    [scope]
  );
  const userMap = useMemo(
    () => new Map(users.map((u) => [u.id, u.name])),
    [users]
  );

  const canEdit = hasPermission("tickets:edit");
  const canAssign = hasPermission("tickets:assign");
  const canDelete = hasPermission("tickets:delete");

  const columns: ColumnDef<Ticket>[] = useMemo(
    () => [
      {
        accessorKey: "title",
        header: "Title",
        cell: ({ row }) => (
          <Link
            href={`/tickets/${row.original.id}`}
            className="font-medium hover:underline"
          >
            {row.original.title}
          </Link>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const ticket = row.original;
          if (!canEdit) return <TicketStatusBadge status={ticket.status} />;
          return (
            <InlineSelect
              value={ticket.status}
              options={TICKET_STATUSES.map((s) => ({
                value: s,
                label: TICKET_STATUS_LABELS[s],
              }))}
              onChange={(val) => {
                editTicket.mutate(
                  { id: ticket.id, updates: { status: val as TicketStatus } },
                  { onError: () => toast.error("Failed to update status") }
                );
              }}
            >
              <TicketStatusBadge status={ticket.status} />
            </InlineSelect>
          );
        },
      },
      {
        accessorKey: "priority",
        header: "Priority",
        cell: ({ row }) => {
          const ticket = row.original;
          if (!canEdit) return <TicketPriorityBadge priority={ticket.priority} />;
          return (
            <InlineSelect
              value={ticket.priority}
              options={TICKET_PRIORITIES.map((p) => ({
                value: p,
                label: TICKET_PRIORITY_LABELS[p],
              }))}
              onChange={(val) => {
                editTicket.mutate(
                  { id: ticket.id, updates: { priority: val as TicketPriority } },
                  { onError: () => toast.error("Failed to update priority") }
                );
              }}
            >
              <TicketPriorityBadge priority={ticket.priority} />
            </InlineSelect>
          );
        },
      },
      {
        accessorKey: "assigneeId",
        header: "Assignee",
        cell: ({ row }) => {
          const ticket = row.original;
          const name = ticket.assigneeId
            ? (userMap.get(ticket.assigneeId) ?? "Unassigned")
            : "Unassigned";
          if (!canAssign) return <span className="text-sm">{name}</span>;
          return (
            <InlineSelect
              value={ticket.assigneeId ?? ""}
              options={[
                { value: "", label: "Unassigned" },
                ...users.map((u) => ({ value: u.id, label: u.name })),
              ]}
              onChange={(val) => {
                editTicket.mutate(
                  { id: ticket.id, updates: { assigneeId: val || null } },
                  { onError: () => toast.error("Failed to update assignee") }
                );
              }}
            >
              <span className="text-sm">{name}</span>
            </InlineSelect>
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: "Created",
        cell: ({ row }) =>
          format(parseISO(row.original.createdAt), "MMM d, yyyy"),
      },
      ...(canEdit || canDelete
        ? [
            {
              id: "actions",
              header: "Actions",
              cell: ({ row }: { row: { original: Ticket } }) => (
                <div className="flex items-center gap-1">
                  <PermissionGate permission="tickets:edit">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setEditTarget(row.original)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </PermissionGate>
                  <PermissionGate permission="tickets:delete">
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
          ]
        : []),
    ],
    [userMap, users, canEdit, canAssign, canDelete, editTicket]
  );

  return (
    <>
      {isLoading ? (
        <LoadingSkeleton variant="table" count={5} />
      ) : error ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !hasPermission("tickets:view") ? (
        <RestrictedState />
      ) : !tickets || tickets.length === 0 ? (
        <EmptyState
          message="No tickets found"
          description="There are no tickets to display at this time."
        />
      ) : (
        <DataTable
          columns={columns}
          data={tickets}
          searchable
          searchColumn="title"
          searchPlaceholder="Search tickets..."
          onLoadMore={fetchNextPage}
          hasMore={hasNextPage}
          isLoadingMore={isFetchingNextPage}
        />
      )}

      {editTarget && (
        <TicketEditDialog
          ticket={editTarget}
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
        title="Delete Ticket"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"? This action cannot be undone.`
            : ""
        }
        confirmText="Delete"
        onConfirm={() => {
          if (deleteTarget) {
            deleteTicket.mutate(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </>
  );
}
