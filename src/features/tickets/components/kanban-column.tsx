"use client";

import { useRef, useEffect } from "react";
import { useDroppable } from "@dnd-kit/core";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Ticket, TicketStatus } from "@/features/tickets/types";
import { TICKET_STATUS_LABELS } from "@/features/tickets/constants";
import { TicketCard } from "./ticket-card";

const COLUMN_ACCENT: Record<TicketStatus, string> = {
  open: "before:bg-rose-500",
  in_progress: "before:bg-violet-500",
  resolved: "before:bg-cyan-500",
  closed: "before:bg-orange-500",
};

const COLUMN_TITLE: Record<TicketStatus, string> = {
  open: "text-rose-600 dark:text-rose-400",
  in_progress: "text-violet-600 dark:text-violet-400",
  resolved: "text-cyan-600 dark:text-cyan-400",
  closed: "text-orange-600 dark:text-orange-400",
};

interface KanbanColumnProps {
  status: TicketStatus;
  tickets: Ticket[];
  onLoadMore: () => void;
  hasMore: boolean;
  isLoadingMore: boolean;
}

export function KanbanColumn({
  status,
  tickets,
  onLoadMore,
  hasMore,
  isLoadingMore,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
          onLoadMore();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, onLoadMore]);

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "relative flex min-w-[280px] flex-1 flex-col rounded-sm bg-card before:absolute before:left-0 before:right-0 before:top-0 before:h-[3px] before:rounded-t-sm",
        isOver ? "bg-muted/50" : COLUMN_ACCENT[status]
      )}
    >
      <div className="flex items-center justify-between border-x border-b px-3 py-2">
        <h3 className={cn("text-sm font-semibold", COLUMN_TITLE[status])}>
          {TICKET_STATUS_LABELS[status]}
        </h3>
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-xs font-medium text-muted-foreground">
          {tickets.length}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-2">
        {tickets.map((ticket) => (
          <TicketCard key={ticket.id} ticket={ticket} />
        ))}
        <div ref={sentinelRef} className="h-1" />
        {isLoadingMore && (
          <div className="flex justify-center py-2">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        )}
      </div>
    </div>
  );
}
