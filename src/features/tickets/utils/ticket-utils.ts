import type { TicketStatus, TicketPriority } from "@/features/tickets/types";
import { TICKET_STATUS_LABELS, TICKET_PRIORITY_LABELS } from "@/features/tickets/constants";

export function getStatusLabel(status: TicketStatus): string {
  return TICKET_STATUS_LABELS[status];
}

export function getPriorityLabel(priority: TicketPriority): string {
  return TICKET_PRIORITY_LABELS[priority];
}

export function getStatusColor(status: TicketStatus): string {
  const colors: Record<TicketStatus, string> = {
    open: "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20",
    in_progress: "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20",
    resolved: "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20",
    closed: "bg-muted text-muted-foreground hover:bg-muted/80",
  };
  return colors[status];
}

export function getPriorityColor(priority: TicketPriority): string {
  const colors: Record<TicketPriority, string> = {
    low: "bg-muted text-muted-foreground hover:bg-muted/80",
    medium: "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20",
    high: "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20",
    critical: "bg-destructive/10 text-destructive hover:bg-destructive/20",
  };
  return colors[priority];
}
