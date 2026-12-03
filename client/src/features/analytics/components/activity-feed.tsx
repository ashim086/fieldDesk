"use client";

import { useRecentActivity } from "../hooks/use-analytics";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { ErrorState } from "@/components/common/error-state";
import { EmptyState } from "@/components/common/empty-state";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { Plus, Check, Clock, X, Activity } from "lucide-react";
import type { TicketStatus } from "@/features/tickets/types";

const STATUS_STYLE: Record<
  TicketStatus,
  { icon: typeof Plus; bg: string; iconColor: string; label: string }
> = {
  open: {
    icon: Plus,
    bg: "bg-blue-100 dark:bg-blue-900/30",
    iconColor: "text-blue-600 dark:text-blue-400",
    label: "Created",
  },
  in_progress: {
    icon: Clock,
    bg: "bg-amber-100 dark:bg-amber-900/30",
    iconColor: "text-amber-600 dark:text-amber-400",
    label: "Updated",
  },
  resolved: {
    icon: Check,
    bg: "bg-emerald-100 dark:bg-emerald-900/30",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    label: "Resolved",
  },
  closed: {
    icon: X,
    bg: "bg-muted",
    iconColor: "text-muted-foreground",
    label: "Closed",
  },
};

interface ActivityFeedProps {
  className?: string;
}

export function ActivityFeed({ className }: ActivityFeedProps) {
  const { data, isLoading, isError, error, refetch } = useRecentActivity();

  if (isLoading) {
    return (
      <LoadingSkeleton variant="card" count={4} className={className} />
    );
  }

  if (isError) {
    return (
      <ErrorState
        message="Failed to load recent activity"
        description={error?.message}
        onRetry={refetch}
        className={className}
      />
    );
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        message="No recent activity"
        description="Recent ticket activity will appear here."
        icon={<Activity className="h-12 w-12" />}
        className={className}
      />
    );
  }

  return (
    <div className={cn("rounded-lg border bg-card p-4", className)}>
      <h3 className="mb-4 text-sm font-semibold text-foreground">
        Recent Activity
      </h3>
      <div className="space-y-3">
        {data.map((ticket) => {
          const style =
            STATUS_STYLE[ticket.status as TicketStatus] ?? STATUS_STYLE.open;
          const Icon = style.icon;
          return (
            <div
              key={ticket.id}
              className="flex items-start gap-3 rounded-lg border p-3"
            >
              <div
                className={cn(
                  "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                  style.bg
                )}
              >
                <Icon className={cn("h-4 w-4", style.iconColor)} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">
                  {ticket.title}
                </p>
                <p className="text-xs text-muted-foreground">{style.label}</p>
              </div>
              <time className="shrink-0 text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(ticket.updatedAt), {
                  addSuffix: true,
                })}
              </time>
            </div>
          );
        })}
      </div>
    </div>
  );
}
