"use client";

import { useMemo, useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Ticket } from "@/features/tickets/types";
import { TicketPriorityBadge } from "./ticket-priority-badge";
import { TicketStatusBadge } from "./ticket-status-badge";
import { TicketEditDialog } from "./ticket-edit-dialog";
import { DeleteDialog } from "./delete-dialog";
import { PermissionGate } from "@/components/permissions/permission-gate";
import { getUsers } from "@/services/storage";
import { filterByOrg } from "@/lib/organization-filter";
import { useOrganization } from "@/hooks/use-organization";
import { usePermission } from "@/hooks/use-permission";

const PRIORITY_ACCENTS: Record<string, string> = {
  critical: "border-l-red-500",
  high: "border-l-orange-400",
  medium: "border-l-yellow-400",
  low: "border-l-sky-400",
};

interface TicketCardProps {
  ticket: Ticket;
}

export function TicketCard({ ticket }: TicketCardProps) {
  const { scope } = useOrganization();
  const { hasPermission } = usePermission();
  const canEdit = hasPermission("tickets:edit");
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: ticket.id,
      data: { ticket },
      disabled: !canEdit,
    });

  const [deleteTarget, setDeleteTarget] = useState<Ticket | null>(null);
  const [editTarget, setEditTarget] = useState<Ticket | null>(null);

  const users = useMemo(
    () => filterByOrg(getUsers().filter((u) => u.organizationId !== null), scope),
    [scope]
  );
  const userMap = useMemo(
    () => new Map(users.map((u) => [u.id, u.name])),
    [users]
  );

  const assigneeName = ticket.assigneeId
    ? (userMap.get(ticket.assigneeId) ?? "Unassigned")
    : "Unassigned";

  const style: React.CSSProperties = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : {};

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        {...listeners}
        {...attributes}
        className={cn(
          "group relative cursor-grab rounded-lg border border-l-[4px] bg-card p-3 shadow-sm transition-all active:cursor-grabbing",
          PRIORITY_ACCENTS[ticket.priority] ?? "border-l-muted",
          isDragging && "opacity-30 shadow-lg"
        )}
      >
        <p className="mb-2 pr-6 text-sm font-semibold leading-tight text-foreground">
          {ticket.title}
        </p>
        <div className="mb-2 flex flex-wrap gap-1.5">
          <TicketPriorityBadge priority={ticket.priority} />
          <TicketStatusBadge status={ticket.status} />
        </div>
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <span className="inline-block h-3 w-3 rounded-full bg-muted-foreground/20" />
          {assigneeName}
        </p>
        <div className="absolute right-2 top-2 flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
          <PermissionGate permission="tickets:edit">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setEditTarget(ticket);
              }}
              className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </PermissionGate>
          <PermissionGate permission="tickets:delete">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setDeleteTarget(ticket);
              }}
              className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </PermissionGate>
        </div>
      </div>
      {editTarget && (
        <TicketEditDialog
          ticket={editTarget}
          open={!!editTarget}
          onOpenChange={(open) => {
            if (!open) setEditTarget(null);
          }}
        />
      )}
      <DeleteDialog
        ticket={deleteTarget}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  );
}
