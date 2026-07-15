import { Badge } from "@/components/ui/badge";
import { getStatusLabel, getStatusColor } from "../utils/ticket-utils";
import type { TicketStatus } from "@/features/tickets/types";
import { cn } from "@/lib/utils";

interface TicketStatusBadgeProps {
  status: TicketStatus;
  className?: string;
}

export function TicketStatusBadge({ status, className }: TicketStatusBadgeProps) {
  return (
    <Badge variant="secondary" className={cn(getStatusColor(status), className)}>
      {getStatusLabel(status)}
    </Badge>
  );
}
