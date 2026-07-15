"use client";

import { useMemo, useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { InfiniteData } from "@tanstack/react-query";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import { useTickets, useEditTicket } from "../hooks/use-tickets";
import { usePermission } from "@/hooks/use-permission";
import { useOrganization } from "@/hooks/use-organization";
import { filterByOrg } from "@/lib/organization-filter";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { ErrorState } from "@/components/common/error-state";
import { RestrictedState } from "@/components/common/restricted-state";
import { TicketPriorityBadge } from "./ticket-priority-badge";
import { TicketStatusBadge } from "./ticket-status-badge";
import { KanbanColumn } from "./kanban-column";
import { getUsers } from "@/services/storage";
import type { Ticket, TicketStatus } from "@/features/tickets/types";
import type { CursorPage } from "@/types/common";

const COLUMNS: { status: TicketStatus; label: string }[] = [
  { status: "open", label: "Open" },
  { status: "in_progress", label: "In Progress" },
  { status: "resolved", label: "Resolved" },
  { status: "closed", label: "Closed" },
];

export function KanbanBoard() {
  const queryClient = useQueryClient();
  const editTicket = useEditTicket();
  const { hasPermission } = usePermission();
  const { scope } = useOrganization();
  const canEdit = hasPermission("tickets:edit");

  const open = useTickets({ status: "open" });
  const inProgress = useTickets({ status: "in_progress" });
  const resolved = useTickets({ status: "resolved" });
  const closed = useTickets({ status: "closed" });

  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);

  const users = useMemo(
    () => filterByOrg(getUsers().filter((u) => u.organizationId !== null), scope),
    [scope]
  );
  const userMap = useMemo(
    () => new Map(users.map((u) => [u.id, u.name])),
    [users]
  );

  const columnMap: Record<TicketStatus, typeof open> = {
    open,
    in_progress: inProgress,
    resolved,
    closed,
  } as const;

  function getTickets(status: TicketStatus): Ticket[] {
    return columnMap[status]?.data?.pages.flatMap((p) => p.data) ?? [];
  }

  const isLoading =
    open.isLoading &&
    inProgress.isLoading &&
    resolved.isLoading &&
    closed.isLoading;

  const anyError =
    open.error || inProgress.error || resolved.error || closed.error;

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const buildKey = useCallback((status: TicketStatus) => {
    return [
      "tickets",
      "infinite",
      scope.organizationId,
      scope.role,
      scope.currentUserId,
      { status },
    ] as const;
  }, [scope.organizationId, scope.role, scope.currentUserId]);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;

      setActiveTicket(null);

      if (!canEdit) return;
      if (!over) return;

      const ticket = active.data.current?.ticket as Ticket | undefined;
      if (!ticket) return;

      const newStatus = over.id as TicketStatus;
      const oldStatus = ticket.status;
      if (oldStatus === newStatus) return;

      const oldKey = buildKey(oldStatus);
      const newKey = buildKey(newStatus);

      const oldSnapshot =
        queryClient.getQueryData<InfiniteData<CursorPage<Ticket>>>(oldKey);
      const newSnapshot =
        queryClient.getQueryData<InfiniteData<CursorPage<Ticket>>>(newKey);

      queryClient.setQueryData<InfiniteData<CursorPage<Ticket>>>(
        oldKey,
        (prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            pages: prev.pages.map((page) => ({
              ...page,
              data: page.data.filter((t) => t.id !== ticket.id),
            })),
          };
        }
      );

      queryClient.setQueryData<InfiniteData<CursorPage<Ticket>>>(
        newKey,
        (prev) => {
          if (!prev) return prev;
          const updatedTicket: Ticket = {
            ...ticket,
            status: newStatus,
            updatedAt: new Date().toISOString(),
          };
          return {
            ...prev,
            pages: prev.pages.map((page, i) =>
              i === 0
                ? { ...page, data: [updatedTicket, ...page.data] }
                : page
            ),
          };
        }
      );

      editTicket.mutate(
        { id: ticket.id, updates: { status: newStatus } },
        {
          onError: () => {
            if (oldSnapshot)
              queryClient.setQueryData(oldKey, oldSnapshot);
            if (newSnapshot)
              queryClient.setQueryData(newKey, newSnapshot);
          },
          onSettled: () => {
            queryClient.invalidateQueries({
              queryKey: ["tickets", "infinite", scope.organizationId],
            });
          },
        }
      );
    },
    [queryClient, editTicket, scope.organizationId, canEdit, buildKey]
  );

  if (isLoading) {
    return <LoadingSkeleton variant="card" count={4} />;
  }

  if (anyError) {
    return (
      <ErrorState
        onRetry={() => {
          void open.refetch();
          void inProgress.refetch();
          void resolved.refetch();
          void closed.refetch();
        }}
      />
    );
  }

  if (!hasPermission("tickets:view")) {
    return <RestrictedState />;
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={(event) => {
        setActiveTicket(event.active.data.current?.ticket ?? null);
      }}
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-row gap-4 overflow-x-auto px-4 pb-4">
        {COLUMNS.map(({ status }) => (
          <KanbanColumn
            key={status}
            status={status}
            tickets={getTickets(status)}
            onLoadMore={() => columnMap[status].fetchNextPage()}
            hasMore={columnMap[status].hasNextPage ?? false}
            isLoadingMore={columnMap[status].isFetchingNextPage}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTicket ? (
          <div className={cn("rounded-lg border bg-card p-3 shadow-lg opacity-80")}>
            <p className="mb-2 text-sm font-semibold leading-tight">
              {activeTicket.title}
            </p>
            <div className="mb-2 flex flex-wrap gap-1.5">
              <TicketPriorityBadge priority={activeTicket.priority} />
              <TicketStatusBadge status={activeTicket.status} />
            </div>
            <p className="text-xs text-muted-foreground">
              {activeTicket.assigneeId
                ? (userMap.get(activeTicket.assigneeId) ?? "Unassigned")
                : "Unassigned"}
            </p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
