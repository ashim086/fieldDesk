"use client";

import { useState } from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { ErrorState } from "@/components/common/error-state";
import { RestrictedState } from "@/components/common/restricted-state";
import { PermissionGate } from "@/components/permissions/permission-gate";
import { TicketEditDialog } from "./ticket-edit-dialog";
import { TicketStatusBadge } from "./ticket-status-badge";
import { TicketPriorityBadge } from "./ticket-priority-badge";
import { useTicket, useDeleteTicket } from "../hooks/use-tickets";
import { usePermission } from "@/hooks/use-permission";
import { getUsers } from "@/services/storage";
import { filterByOrg } from "@/lib/organization-filter";
import { useOrganization } from "@/hooks/use-organization";

interface TicketDetailProps {
  ticketId: string;
}

export function TicketDetail({ ticketId }: TicketDetailProps) {
  const { data: ticket, isLoading, error, refetch } = useTicket(ticketId);
  const { hasPermission } = usePermission();
  const { scope } = useOrganization();
  const deleteTicket = useDeleteTicket();
  const [editOpen, setEditOpen] = useState(false);

  const users = filterByOrg(getUsers(), scope);
  const userMap = new Map(users.map((u) => [u.id, u.name]));

  if (isLoading) {
    return <LoadingSkeleton variant="detail" />;
  }

  if (error) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  if (!hasPermission("tickets:view")) {
    return <RestrictedState />;
  }

  if (!ticket) {
    return (
      <ErrorState
        message="Ticket not found"
        description="The requested ticket could not be found."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/tickets"
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium hover:bg-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Tickets
        </Link>
        <div className="flex items-center gap-2">
          <PermissionGate permission="tickets:edit">
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </PermissionGate>
          <PermissionGate permission="tickets:delete">
            <Button
              variant="destructive"
              size="sm"
              onClick={() => deleteTicket.mutate(ticket.id)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </PermissionGate>
        </div>
      </div>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {ticket.title}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <TicketStatusBadge status={ticket.status} />
          <TicketPriorityBadge priority={ticket.priority} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Assignee
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">
              {ticket.assigneeId
                ? userMap.get(ticket.assigneeId) ?? "Unassigned"
                : "Unassigned"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Created By
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">
              {userMap.get(ticket.createdById) ?? "Unknown"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Created
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">
              {format(parseISO(ticket.createdAt), "MMM d, yyyy h:mm a")}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Last Updated
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">
              {format(parseISO(ticket.updatedAt), "MMM d, yyyy h:mm a")}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Description
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm whitespace-pre-wrap">{ticket.description}</p>
        </CardContent>
      </Card>

      {ticket.tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {ticket.tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
      )}

      <TicketEditDialog
        ticket={ticket}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </div>
  );
}
