"use client";

import { PermissionPageGate } from "@/components/permissions/permission-gate";
import { TicketDetail } from "@/features/tickets/components/ticket-detail";

interface TicketDetailViewProps {
  ticketId: string;
}

export function TicketDetailView({ ticketId }: TicketDetailViewProps) {
  return (
    <PermissionPageGate permission="tickets:view">
      <TicketDetail ticketId={ticketId} />
    </PermissionPageGate>
  );
}
