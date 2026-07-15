import { Badge } from "@/components/ui/badge";
import { getPriorityLabel, getPriorityColor } from "../utils/ticket-utils";
import type { TicketPriority } from "@/features/tickets/types";
import { cn } from "@/lib/utils";

interface TicketPriorityBadgeProps {
  priority: TicketPriority;
  className?: string;
}

export function TicketPriorityBadge({
  priority,
  className,
}: TicketPriorityBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={cn(getPriorityColor(priority), className)}
    >
      {getPriorityLabel(priority)}
    </Badge>
  );
}
