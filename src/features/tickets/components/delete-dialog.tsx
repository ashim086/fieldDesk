"use client";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { useDeleteTicket } from "../hooks/use-tickets";
import type { Ticket } from "@/features/tickets/types";

interface DeleteDialogProps {
  ticket: Ticket | null;
  onClose: () => void;
}

export function DeleteDialog({ ticket, onClose }: DeleteDialogProps) {
  const deleteTicket = useDeleteTicket();

  return (
    <ConfirmDialog
      open={!!ticket}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Delete Ticket"
      description={
        ticket
          ? `Are you sure you want to delete "${ticket.title}"? This action cannot be undone.`
          : ""
      }
      confirmText="Delete"
      onConfirm={() => {
        if (ticket) {
          deleteTicket.mutate(ticket.id);
          onClose();
        }
      }}
    />
  );
}
